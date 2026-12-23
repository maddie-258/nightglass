// ---------------------------------------------------------------------------
// Deep-sky catalog: OpenNGC (CC BY-SA 4.0, Mattia Verga) merged with the hand-written entries in
// data.js. Hand-written entries keep their stories but take OpenNGC's exact positions, sizes and
// shapes; every other kept OpenNGC object is added. DSO entry: [id, name, kind, raH, decDeg, mag,
// sizeArcmin, constellation, extra], where extra = {ngc, type, sub, maj, min, pa, hubble, rv, alt}.
// ---------------------------------------------------------------------------
const NGC_KIND = { G: "galaxy", GPair: "galaxy", GTrpl: "galaxy", GGroup: "galaxy", PN: "nebula", HII: "nebula", EmN: "nebula", RfN: "nebula",
  Neb: "nebula", "Cl+N": "nebula", SNR: "nebula", DrkN: "nebula", OCl: "cluster", GCl: "cluster" };
const NGC_SUB = { G: "Galaxy", GPair: "Pair of galaxies", GTrpl: "Trio of galaxies", GGroup: "Group of galaxies", PN: "Planetary nebula",
  HII: "Emission nebula", EmN: "Emission nebula", RfN: "Reflection nebula", Neb: "Nebula", "Cl+N": "Star cluster in a nebula",
  SNR: "Supernova remnant", DrkN: "Dark nebula", OCl: "Open star cluster", GCl: "Globular star cluster" };

Object.assign(CONSTELLATIONS, {
  Ant: "Antlia", Aps: "Apus", Cae: "Caelum", Cha: "Chamaeleon", Cir: "Circinus", CrA: "Corona Australis", Crt: "Crater", Del: "Delphinus",
  Dor: "Dorado", Equ: "Equuleus", For: "Fornax", Hor: "Horologium", Ind: "Indus", Lac: "Lacerta", LMi: "Leo Minor", Lyn: "Lynx",
  Men: "Mensa", Mic: "Microscopium", Mon: "Monoceros", Nor: "Norma", Oct: "Octans", Pic: "Pictor", Pyx: "Pyxis", Ret: "Reticulum",
  Sge: "Sagitta", Scl: "Sculptor", Sct: "Scutum", Sex: "Sextans", Tel: "Telescopium", Vol: "Volans", Vul: "Vulpecula", Cnc: "Cancer",
  Com: "Coma Berenices", Cam: "Camelopardalis", Psc: "Pisces",
});

(function mergeOpenNGC() {
  const byId = new Map(DSOS.map(d => [d[0], d]));
  const byName = new Map(DSOS.map(d => [d[1].toLowerCase(), d])); // the same object listed under two numbers (IC 434 and Barnard 33)
  for (const line of NGC_DATA.split("\n")) {
    const f = line.split(";"); if (f.length < 14) continue;
    const [rid, m, common, t, ra, dec, maj, mn, pa, mag, hub, con, rv, alt] = f;
    const kind = NGC_KIND[t]; if (!kind) continue;
    const extra = { ngc: rid, type: t, sub: NGC_SUB[t], maj: +maj || null, min: +mn || null, pa: pa === "" ? null : +pa, hubble: hub,
      rv: rv === "" ? null : +rv, alt: [common, ...(alt ? alt.split("|") : [])].filter(Boolean) };
    const mid = m ? "M" + m : null, cur = (mid && byId.get(mid)) || byId.get(rid) || (common && byName.get(common.toLowerCase()));
    if (cur) {
      if (!cur[8]) {
        cur[8] = extra;
        // Exact position and size from OpenNGC (very large objects keep the hand-measured extent).
        cur[3] = +ra; cur[4] = +dec;
        if (+maj && cur[6] < 120) cur[6] = +maj;
        if (cur[5] === undefined || cur[5] === null) cur[5] = mag === "" ? 99 : +mag;
      }
      continue;
    }
    const id = mid || rid;
    if (byId.has(id)) continue;
    const d = [id, common || id, kind, +ra, +dec, mag === "" ? 99 : +mag, +maj || 1, con, extra];
    DSOS.push(d); byId.set(id, d); if (common) byName.set(common.toLowerCase(), d);
  }
})();

// Plain-language reading of a galaxy's Hubble type.
function hubbleText(h) {
  if (!h) return "";
  const arms = /c|d|m/.test(h.slice(-1)) ? "loosely wound arms and a small central bulge" : /a/.test(h.slice(-1)) ? "tightly wound arms and a large central bulge" : "moderately wound arms";
  if (/^E/.test(h)) return "an elliptical galaxy, a smooth oval of mostly old stars with no spiral arms";
  if (/^S0/.test(h)) return "a lenticular galaxy: a flat disc of stars without spiral arms";
  if (/^SB/.test(h)) return `a barred spiral galaxy, with a bar of stars across its centre and ${arms}`;
  if (/^SAB/.test(h)) return `a spiral galaxy with a weak central bar and ${arms}`;
  if (/^S/.test(h)) return `a spiral galaxy with ${arms}`;
  if (/^I/.test(h)) return "an irregular galaxy, without a clear shape";
  return "";
}
// Distance from the galaxy's redshift (Hubble's law, H0 ≈ 70 km/s/Mpc); only meaningful beyond the
// nearby galaxies, whose own motions swamp the expansion.
function redshiftDistance(rv) {
  if (!rv || rv < 1200) return null;
  const mly = rv / 70 * 3.2616;
  return `≈ ${mly >= 100 ? Math.round(mly / 10) * 10 : Math.round(mly)} million ly (from its redshift)`;
}

// Image ellipse for a catalog object's true shape: major/minor axes in arcminutes, position angle
// measured from north through east, as drawn by the given camera.
function catalogEllipse(cam, d) {
  const e = d[8]; if (!e || !e.maj) return null;
  const v = radecToVec(d[3], d[4]), p = cam.project(v); if (!p) return null;
  const step = 0.05 * D2R;
  const n = cam.project(radecToVec(d[3], d[4] + step * R2D)), ea = cam.project(radecToVec(d[3] + step * R2D / 15 / Math.max(0.05, Math.cos(d[4] * D2R)), d[4]));
  if (!n || !ea) return null;
  const pxPerDeg = Math.hypot(n[0] - p[0], n[1] - p[1]) / (step * R2D);
  const nd = [(n[0] - p[0]), (n[1] - p[1])], ed = [(ea[0] - p[0]), (ea[1] - p[1])];
  const nl = Math.hypot(...nd) || 1, el = Math.hypot(...ed) || 1;
  const pa = (e.pa ?? 0) * D2R, dir = [nd[0] / nl * Math.cos(pa) + ed[0] / el * Math.sin(pa), nd[1] / nl * Math.cos(pa) + ed[1] / el * Math.sin(pa)];
  return { a: e.maj / 120 * pxPerDeg, b: (e.min || e.maj) / 120 * pxPerDeg, ang: Math.atan2(dir[1], dir[0]), catalog: true };
}
