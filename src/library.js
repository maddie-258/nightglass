// ---------------------------------------------------------------------------
// Library: every analysed photo, saved so it can be reopened, renamed or deleted.
// On claude.ai it is kept in the viewer's own Claude account (private db rows plus
// uploaded photos), so it survives and syncs between devices. Installed or self-hosted,
// it is kept on the device in IndexedDB.
// Entry: {id, name, nameAuto, takenAt, savedAt, thumb, summary, ai}; the photo is a Blob.
// ---------------------------------------------------------------------------
const Library = (() => {
  let ready = null, lastError = "";
  const withTimeout = (p, ms) => Promise.race([p, new Promise(res => setTimeout(() => res(null), ms))]);

  // Prefers the Claude account; if that isn't available or fails, uses the device. A failed attempt
  // isn't remembered, so the next try starts fresh.
  function init() {
    if (!ready) ready = (async () => {
      let lib = null;
      try { lib = await cloud(); } catch (e) { lastError = "account: " + (e && (e.code || e.message) || e); }
      if (!lib) try { lib = await local(); } catch (e) { lastError += (lastError ? "; " : "") + "device: " + (e && (e.code || e.message) || e); }
      if (!lib) ready = null;
      return lib;
    })();
    return ready;
  }

  // ---- Claude account (claude.ai) ----
  async function cloud() {
    const cl = window.claude;
    if (!cl || typeof cl.use !== "function") return null;
    const [db, assets, user] = await Promise.all(["db", "assets", "user"].map(n => withTimeout(cl.use(n).catch(() => null), 15000)));
    if (!db || !assets || !user) return null;
    const uid = await withTimeout(user.id().catch(() => null), 15000);
    if (!uid) return null;
    // The viewer's own private collection (data/users/<id>): only they can read or change it.
    const col = db.collection("data/users/" + uid);
    return {
      where: "account",
      async list() {
        const snap = await col.get();
        return snap.docs.filter(d => d.exists).map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.savedAt || "").localeCompare(a.savedAt || ""));
      },
      async add(entry, blob) {
        const up = await assets.upload(blob, { type: blob.type || "image/jpeg" });
        const ref = col.doc();
        await ref.set({ ...entry, asset: up.id });
        return ref.id;
      },
      async photo(entry) {
        const res = await fetch("/_blob/" + entry.asset);
        if (!res.ok) throw { code: "photo_missing" };
        return await res.blob();
      },
      async update(id, fields) { await col.doc(id).update(fields); },
      async remove(entry) {
        await col.doc(entry.id).delete();
        if (entry.asset) await assets.delete(entry.asset).catch(() => {});
      },
    };
  }

  // ---- This device (IndexedDB) ----
  async function local() {
    if (!("indexedDB" in window)) return null;
    let dbh;
    try {
      dbh = await new Promise((res, rej) => {
        const rq = indexedDB.open("nightglass", 1);
        rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains("library")) d.createObjectStore("library", { keyPath: "id" }); };
        rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
      });
    } catch { return null; }
    const tx = (mode, fn) => new Promise((res, rej) => {
      const t = dbh.transaction("library", mode), st = t.objectStore("library"), r = fn(st);
      t.oncomplete = () => res(r && "result" in r ? r.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
    return {
      where: "device",
      async list() {
        const all = await tx("readonly", st => st.getAll());
        return (all || []).map(({ blob, ...meta }) => meta).sort((a, b) => (b.savedAt || "").localeCompare(a.savedAt || ""));
      },
      async add(entry, blob) {
        const id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        await tx("readwrite", st => st.put({ ...entry, id, blob }));
        return id;
      },
      async photo(entry) {
        const rec = await tx("readonly", st => st.get(entry.id));
        if (!rec || !rec.blob) throw { code: "photo_missing" };
        return rec.blob;
      },
      async update(id, fields) {
        const rec = await tx("readonly", st => st.get(id));
        if (rec) await tx("readwrite", st => st.put({ ...rec, ...fields }));
      },
      async remove(entry) { await tx("readwrite", st => st.delete(entry.id)); },
    };
  }

  return { init, error: () => lastError };
})();

function canvasBlob(canvas, maxSide, type = "image/jpeg", q = 0.9) {
  const k = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
  const c = document.createElement("canvas"); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
  c.getContext("2d").drawImage(canvas, 0, 0, c.width, c.height);
  return { canvas: c, blob: new Promise(res => c.toBlob(res, type, q)) };
}
