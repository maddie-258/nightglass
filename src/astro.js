// ---------------------------------------------------------------------------
// Astronomy: vectors, ephemerides for the planets and Moon, and a blind
// plate solver that matches star triangles in the photo to the catalog.
// ---------------------------------------------------------------------------
const D2R = Math.PI / 180, R2D = 180 / Math.PI;

function radecToVec(raH, decD) {
  const a = raH * 15 * D2R, d = decD * D2R, c = Math.cos(d);
  return [c * Math.cos(a), c * Math.sin(a), Math.sin(d)];
}
function vecToRadec(v) {
  let ra = Math.atan2(v[1], v[0]) * R2D / 15; if (ra < 0) ra += 24;
  return [ra, Math.asin(Math.max(-1, Math.min(1, v[2]))) * R2D];
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function fmtRA(h) { const hh = Math.floor(h), m = (h - hh) * 60, mm = Math.floor(m), ss = Math.round((m - mm) * 60); return `${hh}h ${String(mm).padStart(2,"0")}m ${String(ss % 60).padStart(2,"0")}s`; }
function fmtDec(d) { const s = d < 0 ? "−" : "+", a = Math.abs(d), dd = Math.floor(a), m = Math.round((a - dd) * 60); return `${s}${dd}° ${String(m % 60).padStart(2,"0")}′`; }

// ---------------- Ephemerides ----------------
function julianDate(date) { return date.getTime() / 86400000 + 2440587.5; }

// JPL approximate Keplerian elements (valid 1800–2050): a, e, I, L, long.peri, long.node, and rates per century.
const ELEMENTS = {
  Mercury:[0.38709927,0.20563593,7.00497902,252.25032350,77.45779628,48.33076593, 0.00000037,0.00001906,-0.00594749,149472.67411175,0.16047689,-0.12534081, -0.42],
  Venus:  [0.72333566,0.00677672,3.39467605,181.97909950,131.60246718,76.67984255, 0.00000390,-0.00004107,-0.00078890,58517.81538729,0.00268329,-0.27769418, -4.40],
  Earth:  [1.00000261,0.01671123,-0.00001531,100.46457166,102.93768193,0, 0.00000562,-0.00004392,-0.01294668,35999.37244981,0.32327364,0, 0],
  Mars:   [1.52371034,0.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891, 0.00001847,0.00007882,-0.00813131,19140.30268499,0.44441088,-0.29257343, -1.52],
  Jupiter:[5.20288700,0.04838624,1.30439695,34.39644051,14.72847983,100.47390909, -0.00011607,-0.00013253,-0.00183714,3034.74612775,0.21252668,0.20469106, -9.40],
  Saturn: [9.53667594,0.05386179,2.48599187,49.95424423,92.59887831,113.66242448, -0.00125060,-0.00050991,0.00193609,1222.49362201,-0.41897216,-0.28867794, -8.88],
  Uranus: [19.18916464,0.04725744,0.77263783,313.23810451,170.95427630,74.01692503, -0.00196176,-0.00004397,-0.00242939,428.48202785,0.40805281,0.04240589, -7.19],
  Neptune:[30.06992276,0.00859048,1.77004347,-55.12002969,44.96476227,131.78422574, 0.00026291,0.00005105,0.00035372,218.45945325,-0.32241464,-0.00508664, -6.87],
};

function helio(name, T) {
  const E0 = ELEMENTS[name];
  const a = E0[0] + E0[6] * T, e = E0[1] + E0[7] * T, I = (E0[2] + E0[8] * T) * D2R;
  const L = E0[3] + E0[9] * T, wbar = E0[4] + E0[10] * T, node = E0[5] + E0[11] * T;
  let M = ((L - wbar) % 360 + 540) % 360 - 180; M *= D2R;
  const w = (wbar - node) * D2R, O = node * D2R;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
  return [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    (sw * sI) * xp + (cw * sI) * yp,
  ];
}
const OBL = 23.43928 * D2R;
function eclToEq(v) { return [v[0], v[1] * Math.cos(OBL) - v[2] * Math.sin(OBL), v[1] * Math.sin(OBL) + v[2] * Math.cos(OBL)]; }

function moonPosition(jd) {
  // Low-precision lunar theory (after Paul Schlyter), geocentric ecliptic of date.
  const d = jd - 2451543.5;
  const N = (125.1228 - 0.0529538083 * d) * D2R, i = 5.1454 * D2R, w = (318.0634 + 0.1643573223 * d) * D2R;
  const a = 60.2666, e = 0.0549, M = (115.3654 + 13.0649929509 * d) * D2R;
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv), r = Math.hypot(xv, yv);
  const xh = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i));
  const zh = r * Math.sin(v + w) * Math.sin(i);
  let lon = Math.atan2(yh, xh) * R2D, lat = Math.atan2(zh, Math.hypot(xh, yh)) * R2D;
  const Ms = (356.0470 + 0.9856002585 * d) * D2R, ws = (282.9404 + 4.70935e-5 * d) * D2R;
  const Lm = N + w + M, Ls = ws + Ms, D = Lm - Ls, F = Lm - N;
  lon += -1.274 * Math.sin(M - 2 * D) + 0.658 * Math.sin(2 * D) - 0.186 * Math.sin(Ms) - 0.059 * Math.sin(2 * M - 2 * D)
       - 0.057 * Math.sin(M - 2 * D + Ms) + 0.053 * Math.sin(M + 2 * D) + 0.046 * Math.sin(2 * D - Ms) + 0.041 * Math.sin(M - Ms)
       - 0.035 * Math.sin(D) - 0.031 * Math.sin(M + Ms) - 0.015 * Math.sin(2 * F - 2 * D) + 0.011 * Math.sin(M - 4 * D);
  lat += -0.173 * Math.sin(F - 2 * D) - 0.055 * Math.sin(M - F - 2 * D) - 0.046 * Math.sin(M + F - 2 * D) + 0.033 * Math.sin(F + 2 * D) + 0.017 * Math.sin(2 * M + F);
  lon -= 1.3972 * ((jd - 2451545) / 36525); // precess back to J2000
  const cl = Math.cos(lat * D2R);
  const ecl = [cl * Math.cos(lon * D2R), cl * Math.sin(lon * D2R), Math.sin(lat * D2R)];
  const distKm = r * 6378.14;
  return { vec: eclToEq(ecl), distKm, elong: Math.acos(Math.cos((lon - (Ls * R2D)) * D2R) * cl) * R2D };
}

// Returns [{name, kind, vec, mag, distAU, ...}]
function solarSystem(date) {
  const jd = julianDate(date), T = (jd - 2451545) / 36525;
  const earth = helio("Earth", T), out = [];
  const rE = Math.hypot(...earth);
  for (const name of ["Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune"]) {
    const p = helio(name, T), g = [p[0] - earth[0], p[1] - earth[1], p[2] - earth[2]];
    const r = Math.hypot(...p), delta = Math.hypot(...g);
    const cosPhase = Math.max(-1, Math.min(1, (r * r + delta * delta - rE * rE) / (2 * r * delta)));
    const phase = Math.acos(cosPhase) * R2D;
    const mag = ELEMENTS[name][12] + 5 * Math.log10(r * delta) + 0.02 * phase;
    out.push({ name, kind: "planet", vec: norm(eclToEq(g)), mag, distAU: delta, sunDistAU: r, illum: (1 + cosPhase) / 2 });
  }
  const m = moonPosition(jd);
  const illum = (1 - Math.cos(m.elong * D2R)) / 2;
  out.push({ name: "Moon", kind: "moon", vec: norm(m.vec), mag: -12.7 + (1 - illum) * 10, distKm: m.distKm, illum, elong: m.elong });
  return out;
}

function moonPhaseName(illum, elong, waxing) {
  if (illum < 0.03) return "New Moon";
  if (illum > 0.97) return "Full Moon";
  const side = waxing ? "Waxing" : "Waning";
  if (Math.abs(illum - 0.5) < 0.08) return waxing ? "First Quarter" : "Last Quarter";
  return `${side} ${illum < 0.5 ? "Crescent" : "Gibbous"}`;
}

// ---------------- Projection model ----------------
// Gnomonic (rectilinear) camera: pixel offset = similarity(u, w), with u = −ξ (east to the left)
// and w = η (north), plus one radial distortion term k1 for wide phone lenses.
function makeBasis(c) {
  let e = cross([0, 0, 1], c);
  if (Math.hypot(...e) < 1e-6) e = [0, 1, 0];
  e = norm(e);
  return { c, e, n: cross(c, e) };
}
function tangent(B, v) {
  const d = dot(v, B.c);
  if (d <= 0.05) return null;
  return [-dot(v, B.e) / d, dot(v, B.n) / d]; // [u, w]
}

class Camera {
  constructor(center, a, b, tx, ty, W, H, k1 = 0) {
    this.B = makeBasis(center); this.a = a; this.b = b; this.tx = tx; this.ty = ty;
    this.W = W; this.H = H; this.k1 = k1; this.half = Math.hypot(W, H) / 2;
  }
  get scale() { return Math.hypot(this.a, this.b); } // pixels per radian at centre
  project(v) {
    const t = tangent(this.B, v); if (!t) return null;
    let X = this.a * t[0] - this.b * t[1] + this.tx, Y = this.b * t[0] + this.a * t[1] + this.ty;
    if (this.k1) { const r2 = (X * X + Y * Y) / (this.half * this.half); if (r2 > 2.5) return null; const f = 1 + this.k1 * r2; X *= f; Y *= f; }
    return [this.W / 2 + X, this.H / 2 - Y];
  }
  unproject(x, y) {
    let X = x - this.W / 2, Y = this.H / 2 - y;
    if (this.k1) { const r2 = (X * X + Y * Y) / (this.half * this.half), f = 1 + this.k1 * r2; X /= f; Y /= f; }
    X -= this.tx; Y -= this.ty;
    const det = this.a * this.a + this.b * this.b;
    const u = (this.a * X + this.b * Y) / det, w = (-this.b * X + this.a * Y) / det;
    const B = this.B;
    return norm([B.c[0] - u * B.e[0] + w * B.n[0], B.c[1] - u * B.e[1] + w * B.n[1], B.c[2] - u * B.e[2] + w * B.n[2]]);
  }
  fov() { const s = this.scale; return [2 * Math.atan(this.W / 2 / s) * R2D, 2 * Math.atan(this.H / 2 / s) * R2D]; }
  rollDeg() { return Math.atan2(this.b, this.a) * R2D; }
}

// Least-squares similarity fit of tangent coords -> pixel offsets, re-centring on the image centre.
function fitCamera(pairs, center, W, H, k1 = 0, iters = 4) {
  let c = center, cam = null;
  const half = Math.hypot(W, H) / 2;
  for (let it = 0; it < iters; it++) {
    const B = makeBasis(c);
    let n = 0, su = 0, sw = 0, sX = 0, sY = 0, suu = 0, sXu = 0, sYw = 0, sYu = 0, sXw = 0;
    for (const p of pairs) {
      const t = tangent(B, p.v); if (!t) continue;
      let X = p.x - W / 2, Y = H / 2 - p.y;
      if (k1) { const r2 = (X * X + Y * Y) / (half * half), f = 1 + k1 * r2; X /= f; Y /= f; }
      const [u, w] = t;
      n++; su += u; sw += w; sX += X; sY += Y;
      suu += u * u + w * w; sXu += X * u; sYw += Y * w; sYu += Y * u; sXw += X * w;
    }
    if (n < 2) return null;
    const mu = su / n, mw = sw / n, mX = sX / n, mY = sY / n;
    const den = suu - n * (mu * mu + mw * mw);
    if (den <= 1e-12) return null;
    const a = ((sXu + sYw) - n * (mX * mu + mY * mw)) / den;
    const b = ((sYu - sXw) - n * (mY * mu - mX * mw)) / den;
    const tx = mX - (a * mu - b * mw), ty = mY - (b * mu + a * mw);
    cam = new Camera(c, a, b, tx, ty, W, H, 0);
    const det = a * a + b * b;
    const u0 = (-a * tx - b * ty) / det, w0 = (b * tx - a * ty) / det;
    c = norm([c[0] - u0 * B.e[0] + w0 * B.n[0], c[1] - u0 * B.e[1] + w0 * B.n[1], c[2] - u0 * B.e[2] + w0 * B.n[2]]);
  }
  if (!cam) return null;
  cam.k1 = k1;
  return cam;
}

// ---------------- Catalog index ----------------
// Every naked-eye star (Yale Bright Star Catalogue, ~9,100 stars). The ~230 stars that have proper
// names and stories (STARS in data.js) are attached to their catalog entries.
let _index = null;
function catalogIndex() {
  if (_index) return _index;
  const stars = [];
  for (const line of BSC_DATA.split("\n")) {
    const f = line.split(";"); if (f.length < 7) continue;
    const ra = +f[0], dec = +f[1];
    stars.push({ ra, dec, mag: +f[2], desig: f[3], con: f[4], sp: f[5] || "A", hr: f[6], v: radecToVec(ra, dec) });
  }
  // Attach proper names: the catalog entry within 0.15° whose brightness is closest.
  const cosNear = Math.cos(0.15 * D2R);
  for (const n of STARS) {
    const v = radecToVec(n[1], n[2]);
    let best = null, bd = Infinity;
    for (const st of stars) {
      if (st.named || dot(st.v, v) < cosNear) continue;
      const d = Math.abs(st.mag - n[3]); if (d < bd) { bd = d; best = st; }
    }
    if (!best || bd > 1.3) { best = { ra: n[1], dec: n[2], mag: n[3], desig: "", con: n[4], sp: n[5], hr: "", v }; stars.push(best); }
    // A close double (Porrima, Alpha Centauri) is listed as two stars but photographs as one point:
    // keep one entry with the pair's combined brightness.
    Object.assign(best, { name: n[0], named: true, bayer: n[6], con: n[4], sp: n[5] || best.sp, mag: n[3] });
  }
  const cosSame = Math.cos(0.03 * D2R), namedList = stars.filter(o => o.named);
  for (let i = stars.length - 1; i >= 0; i--) {
    const st = stars[i]; if (st.named) continue;
    if (namedList.some(o => dot(o.v, st.v) > cosSame)) stars.splice(i, 1);
  }
  for (const st of stars) if (!st.named) {
    st.bayer = st.desig ? `${st.desig} ${st.con}` : `HR ${st.hr}`;
    st.name = st.bayer;
  }
  stars.sort((p, q) => p.mag - q.mag);
  stars.forEach((st, i) => st.i = i);
  const byName = Object.fromEntries(stars.map(st => [st.name, st]));

  // Pattern library: triangles of brighter stars at four scales, so zoomed-in shots (a cluster a
  // degree across) and wide ones (half the sky) both have patterns that fit. Each star is paired
  // with its brightest neighbours at each scale, which keeps the library compact.
  const IDX_MAG = 4.6, idx = stars.filter(st => st.mag <= IDX_MAG), n = idx.length;
  const BIN = 0.025, grid = new Map(), seen = new Set();
  let ntri = 0;
  const addTri = ids => {
    ids = ids.slice().sort((p, q) => p - q); const key = (ids[0] * 2048 + ids[1]) * 2048 + ids[2];
    if (seen.has(key)) return; seen.add(key);
    const P = ids.map(k => idx[k].v);
    const B = makeBasis(norm([P[0][0] + P[1][0] + P[2][0], P[0][1] + P[1][1] + P[2][1], P[0][2] + P[1][2] + P[2][2]]));
    const pts = P.map(v => tangent(B, v)); if (pts.some(q => !q)) return;
    const t = triShape(pts, ids.map(k => idx[k].i)); if (!t) return;
    const gk = Math.floor(t.r1 / BIN) * 1000 + Math.floor(t.r2 / BIN);
    if (!grid.has(gk)) grid.set(gk, []);
    grid.get(gk).push(t); ntri++;
  };
  const ang = new Float32Array(n * n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) ang[i * n + j] = ang[j * n + i] = Math.acos(Math.min(1, dot(idx[i].v, idx[j].v))) * R2D;
  // 1. Every triangle of the brightest stars (to magnitude 3.6) up to 55° across: the shapes the
  //    brightest points of a wide phone photo make.
  const bright = []; for (let i = 0; i < n; i++) if (idx[i].mag <= 3.6) bright.push(i);
  for (let a = 0; a < bright.length; a++) for (let b = a + 1; b < bright.length; b++) {
    const A = bright[a], B2 = bright[b], dab = ang[A * n + B2]; if (dab < 0.15 || dab > 55) continue;
    for (let c = b + 1; c < bright.length; c++) {
      const C = bright[c], dac = ang[A * n + C], dbc = ang[B2 * n + C];
      if (dac < 0.15 || dac > 55 || dbc < 0.15 || dbc > 55) continue;
      addTri([A, B2, C]);
    }
  }
  // 2. Smaller patterns down to magnitude 4.6 at three scales, for zoomed-in shots: each star with
  //    pairs of its brightest neighbours at that scale.
  const BANDS = [[0.2, 1.4], [1, 4.5], [3.5, 14]];
  for (const [lo, hi] of BANDS) for (let i = 0; i < n; i++) {
    const near = [];
    for (let j = 0; j < n; j++) if (j !== i && ang[i * n + j] >= lo && ang[i * n + j] <= hi) near.push(j);
    near.sort((p, q) => idx[p].mag - idx[q].mag);
    const top = near.slice(0, 9);
    for (let x = 0; x < top.length; x++) for (let y = x + 1; y < top.length; y++) addTri([i, top[x], top[y]]);
  }
  _index = { stars, byName, grid, BIN, idxStars: idx, ntri };
  return _index;
}

// Orders a triangle's vertices by the length of the side opposite them and returns
// shape invariants r1 = a/c, r2 = b/c plus orientation sign.
function triShape(pts, ids) {
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const sides = [[d(pts[1], pts[2]), 0], [d(pts[0], pts[2]), 1], [d(pts[0], pts[1]), 2]].sort((x, y) => x[0] - y[0]);
  const [a, b, c] = sides.map(s => s[0]);
  if (c <= 0 || a / c < 0.18) return null; // reject skinny triangles: unstable ratios
  const order = sides.map(s => s[1]);
  const P = order.map(k => pts[k]);
  const orient = Math.sign((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]));
  return { r1: a / c, r2: b / c, orient, ids: order.map(k => ids[k]), c };
}

// ---------------- Solver ----------------
// Matches each detected star to its nearest catalog star (brightest catalog stars first) within R.
function matchStars(cam, targets, pts, W, H, R, limit) {
  const [fx, fy] = cam.fov();
  const cosLim = Math.cos(Math.min(85, Math.hypot(fx, fy) / 2 + 2) * D2R);
  const used = new Uint8Array(pts.length), matches = [], inFrame = [];
  for (const s of targets) {
    if (dot(s.v, cam.B.c) < cosLim) continue;
    const p = cam.project(s.v); if (!p || p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) continue;
    inFrame.push(s);
    let bi = -1, bd = R;
    for (let q = 0; q < pts.length; q++) { if (used[q]) continue; const d = Math.hypot(pts[q].x - p[0], pts[q].y - p[1]); if (d < bd) { bd = d; bi = q; } }
    if (bi >= 0) { used[bi] = 1; matches.push({ star: s, det: pts[bi], d: bd }); }
    if (limit && inFrame.length >= limit) break;
  }
  return { matches, inFrame };
}

// How strongly the photo supports a camera, as log-odds (natural log) against chance alignment.
// Going from the brightest catalog star in the frame downward, each one is either found where
// predicted (strong evidence: a random point rarely falls that close) or missing (mild evidence
// against: clouds, trees and noise hide some stars). A photo only reaches a certain depth, so the
// evidence is taken at the depth where it is strongest.
function verifyCamera(cam, targets, pts, W, H, R) {
  // Bright catalog stars should be among the brighter points in the photo, so the evidence is also
  // weighed using only the brightest detections (in a dense field, faint background stars would
  // otherwise make a chance alignment look likely). The strongest reading is kept.
  let out = null;
  for (const n of [20, 40, 80, pts.length]) {
    if (n > pts.length || (out && n === out.n)) continue;
    const sub = pts.slice(0, n), Nd = sub.length;
    const { matches, inFrame } = matchStars(cam, targets, sub, W, H, R, Math.max(12, Math.min(220, Nd * 2)));
    if (inFrame.length < 4) continue;
    const q = 1 - Math.exp(-Nd * Math.PI * R * R / (W * H)), pm = 0.8;
    const hit = Math.log(pm / q), miss = Math.log((1 - pm) / (1 - q));
    const found = new Set(matches.map(m => m.star));
    let lo = 0, best = -99, depthMag = -9;
    for (const st of inFrame) { lo += found.has(st) ? hit : miss; if (lo > best) { best = lo; depthMag = st.mag; } }
    best -= Math.log(4); // fair cost for trying several readings
    let se = 0; for (const m of matches) se += m.d * m.d;
    const r = { lo: best, depthMag, matches, inFrame, n, rms: matches.length ? Math.sqrt(se / matches.length) : 99 };
    if (!out || r.lo > out.lo) out = r;
  }
  if (out) out.rho = brightnessAgreement(out.matches);
  return out || { lo: -99, matches: [], inFrame: [], rho: 0 };
}

// Spearman rank correlation between catalog brightness and detected brightness of matched stars.
// A real match has brighter catalog stars appearing brighter; a chance alignment shows no relation.
function brightnessAgreement(matches) {
  const ms = matches.filter(m => !m.star.isPlanet), n = ms.length;
  if (n < 5) return 0;
  const rank = arr => { const o = arr.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), r = new Array(arr.length); o.forEach(([, i], k) => r[i] = k); return r; };
  const rm = rank(ms.map(m => m.star.mag)), rf = rank(ms.map(m => -m.det.flux));
  let d2 = 0; for (let i = 0; i < n; i++) d2 += (rm[i] - rf[i]) ** 2;
  return 1 - 6 * d2 / (n * (n * n - 1));
}

// detections: [{x, y, flux}] sorted brightest first. Returns {camera, matches, rms, logOdds} or null.
async function plateSolve(detections, W, H, onProgress, date) {
  const idx = catalogIndex(), stars = idx.stars;
  const planets = date ? solarSystem(date).filter(b => b.kind === "planet" && b.mag < 1.5).map(b => ({ name: b.name, v: b.vec, mag: b.mag, isPlanet: true })) : [];
  // Bright planets often outshine every star in a photo: they count as landmarks too.
  const targets = stars.concat(planets).sort((p, q) => p.mag - q.mag);
  const quickTargets = idx.idxStars.concat(planets);
  const pts = detections.filter(d => !d.extended).slice(0, 150);
  if (pts.length < 4) return null;
  const diag = Math.hypot(W, H), looseR = Math.max(6, diag * 0.016), tightR = Math.max(4, diag * 0.006);
  const quickPts = pts.slice(0, 40);

  // Image triangles: every triple of the 12 brightest points, plus each of the 30 brightest with
  // pairs of its 5 nearest bright neighbours (small patterns, as in a zoomed-in shot).
  const top = pts.slice(0, 30), imgTris = [], seen = new Set();
  const addTri = (i, j, k) => {
    const ids = [i, j, k].sort((p, q) => p - q), key = ids.join(","); if (seen.has(key)) return; seen.add(key);
    const t = triShape(ids.map(m => [top[m].x, -top[m].y]), ids); // image y points down
    if (t && t.c > diag * 0.015) imgTris.push(t);
  };
  for (let i = 0; i < Math.min(12, top.length); i++) for (let j = i + 1; j < Math.min(12, top.length); j++) for (let k = j + 1; k < Math.min(12, top.length); k++) addTri(i, j, k);
  for (let i = 0; i < top.length; i++) {
    const nn = top.map((p, j) => [j, Math.hypot(p.x - top[i].x, p.y - top[i].y)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 5).map(([j]) => j);
    for (let x = 0; x < nn.length; x++) for (let y = x + 1; y < nn.length; y++) addTri(i, nn[x], nn[y]);
  }
  imgTris.sort((p, q) => (p.ids[0] + p.ids[1] + p.ids[2]) - (q.ids[0] + q.ids[1] + q.ids[2]));

  // Turn a 3-star guess into a refined camera and judge it against the whole catalog.
  const refine = cam0 => {
    let cam = cam0;
    let { matches } = matchStars(cam, quickTargets, quickPts, W, H, looseR);
    if (matches.length < 4) return null;
    for (let round = 0; round < 5; round++) {
      const R = round < 2 ? looseR : round < 4 ? looseR * 0.6 : tightR * 1.5;
      const pairs = matches.map(m => ({ x: m.det.x, y: m.det.y, v: m.star.v }));
      const k1 = pairs.length >= 8 && round >= 2 ? estimateK1(cam, pairs) : cam.k1;
      const c2 = fitCamera(pairs, cam.B.c, W, H, k1, 3); if (!c2) break;
      const fx = c2.fov()[0]; if (!(fx > 0.5 && fx < 130)) return null;
      const m2 = matchStars(c2, round < 2 ? quickTargets : targets, round < 2 ? quickPts : pts, W, H, R, 160).matches;
      if (m2.length < 4) break;
      cam = c2; matches = m2;
    }
    const v = verifyCamera(cam, targets, pts, W, H, tightR * 1.5);
    return { cam, ...v };
  };

  let best = null, tested = 0;
  // Real matches line up to a few pixels; a loose fit that collects stars from all over is a coincidence.
  const rmsMax = Math.max(3, tightR * 0.45);
  const t0 = performance.now(); let lastYield = t0;
  const TOL = 0.03;
  outer:
  for (let ti = 0; ti < imgTris.length; ti++) {
    const it = imgTris[ti];
    const k1 = Math.floor(it.r1 / idx.BIN), k2 = Math.floor(it.r2 / idx.BIN);
    for (let d1 = -1; d1 <= 1; d1++) for (let d2 = -1; d2 <= 1; d2++) {
      const bucket = idx.grid.get((k1 + d1) * 1000 + k2 + d2); if (!bucket) continue;
      for (const ct of bucket) {
        if (ct.orient !== it.orient || Math.abs(ct.r1 - it.r1) > TOL || Math.abs(ct.r2 - it.r2) > TOL) continue;
        tested++;
        const pairs = [0, 1, 2].map(m => ({ x: top[it.ids[m]].x, y: top[it.ids[m]].y, v: stars[ct.ids[m]].v }));
        const cam = fitCamera(pairs, norm(pairs.reduce((a, p) => [a[0] + p.v[0], a[1] + p.v[1], a[2] + p.v[2]], [0, 0, 0])), W, H, 0, 3);
        if (!cam) continue;
        const fx = cam.fov()[0]; if (!(fx > 0.5 && fx < 130)) continue;
        // Quick screen against the bright stars only; refine and fully judge the promising ones.
        // Quick screen against the bright stars only. With many stars in frame a few chance
        // alignments are normal, so a guess must clearly beat chance before the full check.
        const qm = matchStars(cam, quickTargets, quickPts, W, H, looseR, quickPts.length), quick = qm.matches.length;
        const chance = qm.inFrame.length * (1 - Math.exp(-quickPts.length * Math.PI * looseR * looseR / (W * H)));
        // Judge by how far the guess beats chance in its own field of view, not by the raw count:
        // 6 of 6 bright stars in a small field is far stronger evidence than 10 coincidences in a wide one.
        const z = (quick - chance) / Math.sqrt(chance + 1);
        if (quick < 5 || z < 3) continue;
        const r = refine(cam);
        if (r && r.rho >= 0.3 && r.rms <= rmsMax && (!best || r.lo > best.lo)) best = r;
        if (best && best.lo > 40) break outer; // overwhelming: stop searching
      }
    }
    if (performance.now() - lastYield > 50) {
      onProgress && onProgress(Math.min(0.95, ti / imgTris.length));
      await new Promise(r => setTimeout(r, 0));
      lastYield = performance.now();
      if (performance.now() - t0 > 8000) break; // real matches are found in well under a second
    }
  }
  // Accept only when the photo makes this camera overwhelmingly more likely than chance
  // (odds above about a billion to one, which also covers the many guesses tried).
  // ...and the matched stars' brightness must agree with the catalog (chance alignments don't).
  if (!best || best.lo < 25 || best.matches.length < 6 || best.rho < 0.3 || best.rms > rmsMax) return null;
  // Final list: every catalog star within a tight radius, for labelling.
  // Label with a radius set by how well the fit actually lines up, so crowded fields don't swap neighbours.
  const finR = Math.max(3, Math.min(tightR * 1.5, 3 * (best.rms || tightR) + 1.5));
  // Only stars down to the depth this photo actually reaches get labels; fainter catalog stars
  // would otherwise be pinned on noise or hot pixels near where they "should" be.
  const fin = matchStars(best.cam, targets.filter(t => t.mag <= best.depthMag + 0.3), pts, W, H, finR);
  let se = 0; for (const m of fin.matches) se += m.d * m.d;
  return { camera: best.cam, matches: fin.matches, rms: Math.sqrt(se / Math.max(1, fin.matches.length)), logOdds: best.lo, tested };
}

function estimateK1(cam, pairs) {
  // With k1 = 0, compare observed radius with model radius: r_obs ≈ r_mod (1 + k1 r²).
  const base = new Camera(cam.B.c, cam.a, cam.b, cam.tx, cam.ty, cam.W, cam.H, 0);
  let num = 0, den = 0;
  for (const p of pairs) {
    const q = base.project(p.v); if (!q) continue;
    const xm = q[0] - cam.W / 2, ym = q[1] - cam.H / 2, xo = p.x - cam.W / 2, yo = p.y - cam.H / 2;
    const rm = Math.hypot(xm, ym) / base.half, ro = Math.hypot(xo, yo) / base.half;
    num += (ro - rm) * rm * rm * rm; den += rm ** 6;
  }
  if (den < 1e-6) return 0;
  return Math.max(-0.15, Math.min(0.15, num / den));
}

// Temperature (K) -> RGB, for star tints. Approximation after Tanner Helland.
function tempToRGB(t) {
  t = Math.max(1000, Math.min(40000, t)) / 100;
  let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
  else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255; }
  const c = x => Math.round(Math.max(0, Math.min(255, x)));
  return [c(r), c(g), c(b)];
}
const SPECTRAL_TEMP = { O: 35000, B: 18000, A: 9000, F: 6800, G: 5600, K: 4400, M: 3300 };
const SPECTRAL_DESC = { O: "Blue (O-type)", B: "Blue-white (B-type)", A: "White (A-type)", F: "Yellow-white (F-type)", G: "Yellow (G-type)", K: "Orange (K-type)", M: "Red (M-type)" };
