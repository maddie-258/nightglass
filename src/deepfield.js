// ---------------------------------------------------------------------------
// Telescope close-ups: the stars around a galaxy or nebula are far fainter than any naked-eye
// catalog, so these photos are matched against the faint stars (ESA Gaia DR3, G < 13.5) around the
// ~450 most-photographed deep-sky objects. A name is only given when the star pattern confirms it.
// fields.bin: [uint32 header length][header JSON][per star: int16 x, int16 y (0.5″ units of
// RA·cos(Dec) and Dec offset from the field centre), uint8 G magnitude × 10].
// ---------------------------------------------------------------------------
const DeepFields = (() => {
  let loading = null;

  function load() {
    if (!loading) loading = (async () => {
      // The binary file where it can be served (the installable app); a base64 text copy elsewhere.
      let buf = null;
      try { const res = await fetch("fields.bin"); if (res.ok && !/text\/html/.test(res.headers.get("content-type") || "")) buf = await res.arrayBuffer(); } catch {}
      if (!buf) {
        const res = await fetch("fields.txt"); if (!res.ok) throw new Error("fields " + res.status);
        const bin = atob((await res.text()).trim()), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        buf = u8.buffer;
      }
      const dv = new DataView(buf);
      const hlen = dv.getUint32(0, true);
      const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hlen)));
      let off = 4 + hlen;
      const fields = header.fields.map(f => {
        const c = Math.cos(f.dec * D2R), stars = [];
        for (let i = 0; i < f.n; i++, off += 5) {
          const dx = dv.getInt16(off, true) * 0.5 / 3600, dy = dv.getInt16(off + 2, true) * 0.5 / 3600, mag = dv.getUint8(off + 4) / 10;
          const ra = (f.ra + dx / Math.max(0.02, c)) / 15, dec = f.dec + dy;
          stars.push({ v: radecToVec(ra, dec), mag, gaia: true, name: "" });
        }
        return { id: f.id, center: radecToVec(f.ra / 15, f.dec), r: f.r, stars };
      });
      // Pattern library per field: each of the 40 brightest stars with pairs of its 6 nearest
      // bright neighbours, plus every triangle of the 10 brightest.
      const BIN = 0.025, grid = new Map();
      fields.forEach((f, fi) => {
        const top = f.stars.slice(0, 40), B = makeBasis(f.center), t2 = top.map(s => tangent(B, s.v));
        const seen = new Set();
        const add = ids => {
          ids.sort((a, b) => a - b); const key = (ids[0] * 64 + ids[1]) * 64 + ids[2]; if (seen.has(key)) return; seen.add(key);
          const t = triShape(ids.map(k => t2[k]), ids); if (!t) return;
          t.field = fi;
          const gk = Math.floor(t.r1 / BIN) * 1000 + Math.floor(t.r2 / BIN);
          if (!grid.has(gk)) grid.set(gk, []); grid.get(gk).push(t);
        };
        for (let i = 0; i < Math.min(10, top.length); i++) for (let j = i + 1; j < Math.min(10, top.length); j++) for (let k = j + 1; k < Math.min(10, top.length); k++) add([i, j, k]);
        for (let i = 0; i < top.length; i++) {
          const nn = top.map((s, j) => [j, Math.hypot(t2[j][0] - t2[i][0], t2[j][1] - t2[i][1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([j]) => j);
          for (let x = 0; x < nn.length; x++) for (let y = x + 1; y < nn.length; y++) add([i, nn[x], nn[y]]);
        }
      });
      return { fields, grid, BIN };
    })();
    return loading.catch(e => { loading = null; throw e; });
  }

  // Returns {camera, matches, rms, logOdds, field} or null.
  async function solve(detections, W, H, onProgress, budgetMs = 6000) {
    let lib; try { lib = await load(); } catch { return null; }
    const pts = detections.filter(d => !d.extended).slice(0, 150);
    if (pts.length < 6) return null;
    const diag = Math.hypot(W, H), looseR = Math.max(6, diag * 0.016), tightR = Math.max(4, diag * 0.006), quickPts = pts.slice(0, 40);
    const top = pts.slice(0, 30), imgTris = [], seen = new Set();
    const addTri = (i, j, k) => {
      const ids = [i, j, k].sort((p, q) => p - q), key = ids.join(","); if (seen.has(key)) return; seen.add(key);
      const t = triShape(ids.map(m => [top[m].x, -top[m].y]), ids); if (t && t.c > diag * 0.02) imgTris.push(t);
    };
    for (let i = 0; i < Math.min(12, top.length); i++) for (let j = i + 1; j < Math.min(12, top.length); j++) for (let k = j + 1; k < Math.min(12, top.length); k++) addTri(i, j, k);
    for (let i = 0; i < top.length; i++) {
      const nn = top.map((p, j) => [j, Math.hypot(p.x - top[i].x, p.y - top[i].y)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 5).map(([j]) => j);
      for (let x = 0; x < nn.length; x++) for (let y = x + 1; y < nn.length; y++) addTri(i, nn[x], nn[y]);
    }
    imgTris.sort((p, q) => (p.ids[0] + p.ids[1] + p.ids[2]) - (q.ids[0] + q.ids[1] + q.ids[2]));
    const refine = (cam0, f) => {
      const quickT = f.stars.slice(0, 40);
      let cam = cam0, { matches } = matchStars(cam, quickT, quickPts, W, H, looseR);
      if (matches.length < 4) return null;
      for (let round = 0; round < 5; round++) {
        const R = round < 2 ? looseR : round < 4 ? looseR * 0.6 : tightR * 1.5;
        const c2 = fitCamera(matches.map(m => ({ x: m.det.x, y: m.det.y, v: m.star.v })), cam.B.c, W, H, 0, 3); if (!c2) break;
        const fx = c2.fov()[0]; if (!(fx > 0.05 && fx < 8)) return null;
        const m2 = matchStars(c2, round < 2 ? quickT : f.stars, round < 2 ? quickPts : pts, W, H, R, 200).matches;
        if (m2.length < 4) break; cam = c2; matches = m2;
      }
      return { cam, field: f, ...verifyCamera(cam, f.stars, pts, W, H, tightR * 1.5) };
    };
    let best = null;
    const rmsMax = Math.max(3, tightR * 0.45); // real matches line up to a few pixels
    const t0 = performance.now(); let lastYield = t0;
    outer:
    for (let ti = 0; ti < imgTris.length; ti++) {
      const it = imgTris[ti], k1 = Math.floor(it.r1 / lib.BIN), k2 = Math.floor(it.r2 / lib.BIN);
      for (let d1 = -1; d1 <= 1; d1++) for (let d2 = -1; d2 <= 1; d2++) {
        const bucket = lib.grid.get((k1 + d1) * 1000 + k2 + d2); if (!bucket) continue;
        for (const ct of bucket) {
          if (ct.orient !== it.orient || Math.abs(ct.r1 - it.r1) > 0.03 || Math.abs(ct.r2 - it.r2) > 0.03) continue;
          const f = lib.fields[ct.field];
          const pairs = [0, 1, 2].map(m => ({ x: top[it.ids[m]].x, y: top[it.ids[m]].y, v: f.stars[ct.ids[m]].v }));
          const cam = fitCamera(pairs, f.center, W, H, 0, 3); if (!cam) continue;
          const fx = cam.fov()[0]; if (!(fx > 0.05 && fx < 8)) continue;
          const qm = matchStars(cam, f.stars.slice(0, 40), quickPts, W, H, looseR, quickPts.length), quick = qm.matches.length;
          const chance = qm.inFrame.length * (1 - Math.exp(-quickPts.length * Math.PI * looseR * looseR / (W * H)));
          if (quick < 5 || (quick - chance) / Math.sqrt(chance + 1) < 3) continue;
          const r = refine(cam, f);
          if (r && r.rho >= 0.3 && r.rms <= rmsMax && (!best || r.lo > best.lo)) best = r;
          if (best && best.lo > 40) break outer;
        }
      }
      if (performance.now() - lastYield > 50) {
        onProgress && onProgress(Math.min(0.95, ti / imgTris.length));
        await new Promise(r => setTimeout(r, 0)); lastYield = performance.now();
        if (performance.now() - t0 > budgetMs) break;
      }
    }
    // Same bar as the main matcher, plus enough stars to be sure in a small field.
    // Searching ~450 fields tries more guesses than the wide-sky search, so the bar is a little higher.
    if (!best || best.lo < 30 || best.matches.length < 8 || best.rho < 0.3 || best.rms > rmsMax) return null;
    const finR = Math.max(3, Math.min(tightR * 1.5, 3 * (best.rms || tightR) + 1.5));
    const fin = matchStars(best.cam, best.field.stars.filter(t => t.mag <= best.depthMag + 0.3), pts, W, H, finR);
    return { camera: best.cam, matches: fin.matches, rms: best.rms, logOdds: best.lo, field: best.field.id, deep: true };
  }

  return { load, solve };
})();
