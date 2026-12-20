// ---------------------------------------------------------------------------
// The Moon: finding its disc, keeping its detail, reading its surface,
// and using it as a landmark to work out where the camera points.
// ---------------------------------------------------------------------------
const MOON_RADIUS_KM = 1737.4;

// Named surface features: [name, type, selenographic lat, lon (east +), diameter km]
const LUNAR_FEATURES = [
  ["Oceanus Procellarum","mare",18.4,-57.4,2590],
  ["Mare Imbrium","mare",32.8,-15.6,1146],
  ["Mare Frigoris","mare",56.0,1.4,1446],
  ["Mare Serenitatis","mare",28.0,17.5,674],
  ["Mare Tranquillitatis","mare",8.5,31.4,873],
  ["Mare Crisium","mare",17.0,59.1,556],
  ["Mare Fecunditatis","mare",-7.8,51.3,909],
  ["Mare Nectaris","mare",-15.2,35.5,333],
  ["Mare Nubium","mare",-21.3,-16.6,715],
  ["Mare Humorum","mare",-24.4,-38.6,389],
  ["Mare Vaporum","mare",13.3,3.6,245],
  ["Mare Cognitum","mare",-10.0,-23.1,376],
  ["Tycho","crater",-43.3,-11.4,85],
  ["Copernicus","crater",9.6,-20.1,93],
  ["Kepler","crater",8.1,-38.0,32],
  ["Aristarchus","crater",23.7,-47.4,40],
  ["Plato","crater",51.6,-9.4,101],
  ["Clavius","crater",-58.8,-14.1,225],
  ["Grimaldi","crater",-5.2,-68.6,172],
  ["Langrenus","crater",-8.9,61.0,132],
  ["Theophilus","crater",-11.4,26.4,100],
  ["Ptolemaeus","crater",-9.3,-1.9,154],
  ["Archimedes","crater",29.7,-4.0,81],
  ["Tranquility Base","site",0.67,23.47,0],
];

const LUNAR_LORE = {
  "Oceanus Procellarum":{ means:"Ocean of Storms", about:"The largest dark plain on the Moon, covering about 4 million km². Apollo 12 landed in it in 1969, and China's Chang'e 5 brought samples back from its northern part in 2020." },
  "Mare Imbrium":{ means:"Sea of Showers", about:"A basin blasted out by a huge impact about 3.9 billion years ago and later flooded by lava. Its curved mountain rims are easy to see in binoculars." },
  "Mare Frigoris":{ means:"Sea of Cold", about:"A long, narrow band of dark lava stretching across the Moon's far north." },
  "Mare Serenitatis":{ means:"Sea of Serenity", about:"Apollo 17, the last crewed Moon landing, touched down in the Taurus–Littrow valley on its eastern edge in December 1972." },
  "Mare Tranquillitatis":{ means:"Sea of Tranquility", about:"Apollo 11 landed here on 20 July 1969. Its lava is rich in titanium, which gives it a faint blue tint in colour-enhanced photos." },
  "Mare Crisium":{ means:"Sea of Crises", about:"A dark oval cut off from the other seas. The Soviet Luna 24 probe returned samples from it in 1976, and Firefly's Blue Ghost lander touched down there in 2025." },
  "Mare Fecunditatis":{ means:"Sea of Fertility", about:"Site of Luna 16, which in 1970 made the first robotic return of lunar soil to Earth." },
  "Mare Nectaris":{ means:"Sea of Nectar", about:"A small, round basin. It gives its name to the Nectarian period, one of the main eras of lunar history." },
  "Mare Nubium":{ means:"Sea of Clouds", about:"Home to the Straight Wall (Rupes Recta), a 110 km fault that shows as a dark line when sunlight strikes it at a low angle." },
  "Mare Humorum":{ means:"Sea of Moisture", about:"A round basin near the south-western edge of the Moon, ringed by fractured craters." },
  "Mare Vaporum":{ means:"Sea of Vapours", about:"A small lava plain near the centre of the Moon's near side." },
  "Mare Cognitum":{ means:"The Sea That Has Become Known", about:"Named in 1964 after NASA's Ranger 7 sent back the first close-up pictures of the Moon from here. Apollo 14 later landed nearby." },
  "Tycho":{ means:"Named after Tycho Brahe", about:"A young crater, about 108 million years old. Bright rays of thrown-out rock spread more than 1,500 km from it and are most obvious near full Moon. Surveyor 7 landed on its rim in 1968." },
  "Copernicus":{ means:"Named after Nicolaus Copernicus", about:"A 93 km crater with terraced walls and central peaks, about 800 million years old. Sometimes called the Monarch of the Moon." },
  "Kepler":{ means:"Named after Johannes Kepler", about:"A small crater surrounded by a bright splash of rays, easy to spot near full Moon." },
  "Aristarchus":{ means:"Named after Aristarchus of Samos", about:"The brightest large feature on the Moon. It is so reflective it can sometimes be seen on the Moon's dark side, lit only by earthshine." },
  "Plato":{ means:"Named after the philosopher", about:"A 101 km crater whose smooth, dark floor of lava makes it stand out on the Moon's northern highlands." },
  "Clavius":{ means:"Named after Christopher Clavius", about:"One of the largest craters on the near side, 225 km across. In 2020 the SOFIA airborne telescope detected water molecules in sunlit ground here." },
  "Grimaldi":{ means:"Named after Francesco Grimaldi", about:"A dark-floored basin near the western edge, one of the darkest patches on the Moon's face." },
  "Langrenus":{ means:"Named after Michael van Langren", about:"A 132 km crater near the eastern edge with bright walls and central peaks." },
  "Theophilus":{ means:"Named after Theophilus of Alexandria", about:"A deep 100 km crater with a tall cluster of central mountains, on the edge of the Sea of Nectar." },
  "Ptolemaeus":{ means:"Named after Claudius Ptolemy", about:"An ancient walled plain near the centre of the Moon's face, its floor smoothed by lava." },
  "Archimedes":{ means:"Named after Archimedes", about:"An 81 km crater flooded by the same lava that filled the Sea of Showers around it." },
  "Tranquility Base":{ means:"Apollo 11 landing site", about:"Neil Armstrong and Buzz Aldrin landed here on 20 July 1969, the first people to walk on another world. The site itself is far too small to see from Earth; the marker shows where it is." },
};

// Dark areas used as a template for recognising the Moon's orientation: [lat, lon, radius km, darkness]
const MOON_DARK = [
  [32.8,-15.6,540,0.42],[28.0,17.5,330,0.45],[8.5,31.4,400,0.45],[17.0,59.1,250,0.45],[-7.8,51.3,330,0.38],
  [-15.2,35.5,160,0.38],[-21.3,-16.6,330,0.32],[-24.4,-38.6,190,0.38],[13.3,3.6,120,0.3],[-10.0,-23.1,180,0.3],
  [56.0,1.4,230,0.3],[57,-25,200,0.3],[55,30,170,0.28],[7.5,-30.9,240,0.32],
  [25,-50,520,0.42],[5,-55,480,0.42],[-5,-45,350,0.36],[38,-62,330,0.36],[-5.2,-68.6,80,0.4],[51.6,-9.4,48,0.4],
];
// Bright young craters.
const MOON_BRIGHT = [[-43.3,-11.4,45,0.35],[9.6,-20.1,45,0.25],[8.1,-38.0,25,0.25],[23.7,-47.4,22,0.45]];

const ortho = (lat, lon) => [Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R), Math.cos(lat * D2R) * Math.cos(lon * D2R)];
const _darkProj = MOON_DARK.map(([la, lo, rk, d]) => { const p = ortho(la, lo); return { u: p[0], v: p[1], r: rk / MOON_RADIUS_KM, d }; });
const _brightProj = MOON_BRIGHT.map(([la, lo, rk, d]) => { const p = ortho(la, lo); return { u: p[0], v: p[1], r: rk / MOON_RADIUS_KM, d }; });

// Albedo at a point on the visible disc (u toward Mare Crisium, v north), 1 = bright highland.
function moonAlbedo(u, v) {
  let a = 1;
  for (const s of _darkProj) {
    const d = Math.hypot(u - s.u, v - s.v); if (d > s.r * 1.25) continue;
    const t = Math.min(1, Math.max(0, (s.r * 1.25 - d) / (s.r * 0.5)));
    a = Math.min(a, 1 - s.d * t * t * (3 - 2 * t));
  }
  for (const s of _brightProj) {
    const d = Math.hypot(u - s.u, v - s.v); if (d < s.r) a += s.d * (1 - d / s.r);
  }
  return a;
}

// Image basis for a Moon whose north points at angle th (0 = image up, clockwise), y-down image coords.
function moonBasis(th) { return { e1: [Math.cos(th), Math.sin(th)], e2: [Math.sin(th), -Math.cos(th)] }; }

function sunVector(date) {
  const T = (julianDate(date) - 2451545) / 36525, e = helio("Earth", T);
  return norm(eclToEq([-e[0], -e[1], -e[2]]));
}
function moonWaxing(date) {
  const jd = julianDate(date);
  return moonPosition(jd + 0.5).elong > moonPosition(jd).elong;
}

// ---------------- Finding the disc ----------------
// Returns {x, y, r, litFrac, limbAngle|null, samples} or null.
function findMoon(canvas) {
  const W = canvas.width, H = canvas.height;
  const data = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const f = Math.max(1, Math.ceil(Math.max(W, H) / 500)), w = Math.floor(W / f), h = Math.floor(H / f);
  const lumAt = (x, y) => { const k = (y * W + x) * 4; return 0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]; };
  const L = new Float32Array(w * h); let maxL = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let dy = 0; dy < f; dy += Math.max(1, f >> 1)) for (let dx = 0; dx < f; dx += Math.max(1, f >> 1)) { s += lumAt(x * f + dx, y * f + dy); n++; }
    const v = s / n; L[y * w + x] = v; if (v > maxL) maxL = v;
  }
  if (maxL < 110) return null;
  const T = Math.max(90, maxL * 0.3);
  // Largest bright connected region.
  const lab = new Int32Array(w * h).fill(-1); const comps = [];
  for (let i = 0; i < w * h; i++) {
    if (L[i] < T || lab[i] >= 0) continue;
    const stack = [i]; lab[i] = i; let area = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
    while (stack.length) {
      const p = stack.pop(), px = p % w, py = (p / w) | 0; area++;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = px + dx, yy = py + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const q = yy * w + xx; if (lab[q] >= 0 || L[q] < T) continue;
        lab[q] = i; stack.push(q);
      }
    }
    comps.push({ area, x0, y0, x1, y1 });
  }
  comps.sort((a, b) => b.area - a.area);
  // Fit each of the biggest bright regions; the Moon is the largest true disc (bigger than any planet's glare).
  let pick = null;
  for (const c of comps.slice(0, 4)) {
    if (c.area * f * f < 12) break; // a thin crescent covers few downsampled cells; size is checked after fitting
    const m = fitDisc(c);
    if (m && m.r >= 5.5 && (!pick || m.r > pick.r)) pick = m;
  }
  return pick;

  function fitDisc(best) {
  // Full-resolution outline of the lit region inside an expanded box.
  const pad = Math.max(12, Math.max(best.x1 - best.x0, best.y1 - best.y0) * f * 0.6);
  const bx0 = Math.max(0, Math.floor(best.x0 * f - pad)), by0 = Math.max(0, Math.floor(best.y0 * f - pad));
  const bx1 = Math.min(W - 1, Math.ceil((best.x1 + 1) * f + pad)), by1 = Math.min(H - 1, Math.ceil((best.y1 + 1) * f + pad));
  const vals = [];
  for (let y = by0; y <= by1; y += 2) for (let x = bx0; x <= bx1; x += 2) vals.push(lumAt(x, y));
  vals.sort((a, b) => a - b);
  const p99 = vals[Math.floor(vals.length * 0.995)], bgv = vals[Math.floor(vals.length * 0.2)];
  const Tf = bgv + (p99 - bgv) * 0.35;
  let cx = 0, cy = 0, cn = 0;
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (lumAt(x, y) > Tf) { cx += x; cy += y; cn++; }
  if (cn < 30) return null;
  cx /= cn; cy /= cn;
  // Outermost lit pixel along rays from the centroid.
  const pts = [], maxR = Math.hypot(bx1 - bx0, by1 - by0);
  for (let a = 0; a < 720; a++) {
    const ang = a * Math.PI / 360, ca = Math.cos(ang), sa = Math.sin(ang);
    let last = -1;
    for (let r = 0; r < maxR; r += 0.75) {
      const x = Math.round(cx + ca * r), y = Math.round(cy + sa * r);
      if (x < bx0 || y < by0 || x > bx1 || y > by1) break;
      if (lumAt(x, y) > Tf) last = r;
    }
    if (last > 0) {
      const x = cx + ca * last, y = cy + sa * last;
      if (x > 1 && y > 1 && x < W - 2 && y < H - 2) pts.push([x, y]);
    }
  }
  if (pts.length < 20) return null;
  // Widest span of the lit outline. At any phase the two horn tips sit on a full diameter,
  // so this span is the Moon's diameter and its midpoint is the centre. Robust for small discs.
  let D = 0, pa = pts[0], pb = pts[0];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = (pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2;
    if (d > D) { D = d; pa = pts[i]; pb = pts[j]; }
  }
  const Cd = { x: (pa[0] + pb[0]) / 2, y: (pa[1] + pb[1]) / 2, r: Math.sqrt(D) / 2 };
  // RANSAC circle on the outline, more precise for a well-resolved disc. The sunlit limb is always
  // a half circle, so it wins over the terminator.
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let Cr = null;
  for (let it = 0; it < 500; it++) {
    const [a, b, c] = [pts[Math.floor(rnd() * pts.length)], pts[Math.floor(rnd() * pts.length)], pts[Math.floor(rnd() * pts.length)]];
    const Cc = circle3(a, b, c); if (!Cc || Cc.r < 3 || Cc.r > Math.max(W, H)) continue;
    const tol = Math.max(1.2, Cc.r * 0.025);
    let n = 0; for (const p of pts) if (Math.abs(Math.hypot(p[0] - Cc.x, p[1] - Cc.y) - Cc.r) < tol) n++;
    if (!Cr || n > Cr.n) Cr = { ...Cc, n };
  }
  if (Cr) {
    for (let k = 0; k < 3; k++) {
      const tol = Math.max(1.2, Cr.r * 0.03);
      const inl = pts.filter(p => Math.abs(Math.hypot(p[0] - Cr.x, p[1] - Cr.y) - Cr.r) < tol);
      const fit = kasaFit(inl); if (fit) Cr = { ...fit, inl };
    }
    const inl = Cr.inl || [];
    const angs = inl.map(p => Math.atan2(p[1] - Cr.y, p[0] - Cr.x)).sort((a, b) => a - b);
    let gap = angs.length ? angs[0] + 2 * Math.PI - angs[angs.length - 1] : 7;
    for (let i = 1; i < angs.length; i++) gap = Math.max(gap, angs[i] - angs[i - 1]);
    if (inl.length < pts.length * 0.3 || 2 * Math.PI - gap < 140 * D2R) Cr = null;
  }
  let C;
  if (Cr && Math.abs(Cr.r - Cd.r) < Cd.r * 0.2) C = Cr;
  else {
    // Use the span estimate if the outline sits inside that circle and hugs its edge for a good stretch.
    const ds = pts.map(p => Math.hypot(p[0] - Cd.x, p[1] - Cd.y));
    if (Cd.r < 3 || ds.filter(d => d <= Cd.r * 1.1 + 1).length < pts.length * 0.92) return null;
    // The outer edge must follow the circle for at least ~110° (the sunlit limb is 180°; thin horns fade).
    const bins = new Uint8Array(36);
    pts.forEach((p, i) => { if (ds[i] > Cd.r * 0.8) bins[Math.floor(((Math.atan2(p[1] - Cd.y, p[0] - Cd.x) + Math.PI) / (2 * Math.PI)) * 36) % 36] = 1; });
    if (bins.reduce((a, b) => a + b, 0) < 11) return null;
    C = Cd;
  }
  // Lit fraction and the direction of the lit side.
  let lit = 0, lx = 0, ly = 0, tot = 0;
  const R = C.r, x0 = Math.max(0, Math.floor(C.x - R)), x1 = Math.min(W - 1, Math.ceil(C.x + R)), y0 = Math.max(0, Math.floor(C.y - R)), y1 = Math.min(H - 1, Math.ceil(C.y + R));
  const stepD = Math.max(1, Math.floor(R / 120));
  const Tlit = bgv + (p99 - bgv) * 0.1; // low cut: dark seas and the dim terminator zone still count as lit
  for (let y = y0; y <= y1; y += stepD) for (let x = x0; x <= x1; x += stepD) {
    const dx = x - C.x, dy = y - C.y; if (dx * dx + dy * dy > R * R) continue;
    tot++; if (lumAt(x, y) > Tlit) { lit++; lx += dx; ly += dy; }
  }
  const litFrac = lit / Math.max(1, tot);
  const off = Math.hypot(lx, ly) / Math.max(1, lit) / R;
  const limbAngle = R >= 6 && litFrac < 0.88 && off > 0.06 ? Math.atan2(ly, lx) : null;
  // Is it really the Moon? The Moon is grey, not strongly coloured (a blue reflection nebula is)...
  let cr = 0, cg = 0, cb = 0;
  for (let y = y0; y <= y1; y += stepD) for (let x = x0; x <= x1; x += stepD) {
    const dx = x - C.x, dy = y - C.y; if (dx * dx + dy * dy > R * R * 0.8 || lumAt(x, y) <= Tlit) continue;
    const k = (y * W + x) * 4; cr += data[k]; cg += data[k + 1]; cb += data[k + 2];
  }
  const cmax = Math.max(cr, cg, cb), chroma = cmax > 0 ? (cmax - Math.min(cr, cg, cb)) / cmax : 0;
  if (chroma > 0.35) return null;
  // ...and its sunlit edge is sharp: bright just inside the rim, much darker just outside.
  let edge = 1;
  if (R >= 12) {
    const conts = [];
    for (let a = 0; a < 72; a++) {
      const ang = a * Math.PI / 36, ca = Math.cos(ang), sa = Math.sin(ang);
      const xi = Math.round(C.x + ca * R * 0.88), yi = Math.round(C.y + sa * R * 0.88), xo = Math.round(C.x + ca * (R * 1.15 + 2)), yo = Math.round(C.y + sa * (R * 1.15 + 2));
      if (xi < 0 || yi < 0 || xi >= W || yi >= H || xo < 0 || yo < 0 || xo >= W || yo >= H) continue;
      const li = lumAt(xi, yi); if (li < Tf) continue;
      conts.push((li - lumAt(xo, yo)) / li);
    }
    if (conts.length >= 6) { conts.sort((p, q) => p - q); edge = conts[conts.length >> 1]; }
    if (edge < 0.45) return null;
  }
  // Luminance samples across the disc, for reading its surface later.
  const samples = [];
  if (R >= 40) {
    const N = 64;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1; if (u * u + v * v > 0.88) continue;
      const x = Math.round(C.x + u * R), y = Math.round(C.y + v * R); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
      let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += lumAt(x + dx, y + dy);
      samples.push({ u, v, lum: s / 9 });
    }
  }
  return { x: C.x, y: C.y, r: R, litFrac, limbAngle, samples, saturated: p99 > 250, chroma, edge };
  }
}

function circle3(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-6) return null;
  const a2 = a[0] ** 2 + a[1] ** 2, b2 = b[0] ** 2 + b[1] ** 2, c2 = c[0] ** 2 + c[1] ** 2;
  const x = (a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d;
  const y = (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d;
  return { x, y, r: Math.hypot(a[0] - x, a[1] - y) };
}
function kasaFit(pts) {
  if (pts.length < 3) return null;
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0; const n = pts.length;
  for (const [x, y] of pts) { const z = x * x + y * y; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sxz += x * z; syz += y * z; sz += z; }
  // Solve [sxx sxy sx; sxy syy sy; sx sy n] [A B C]' = [sxz syz sz]'
  const M = [[sxx, sxy, sx, sxz], [sxy, syy, sy, syz], [sx, sy, n, sz]];
  for (let i = 0; i < 3; i++) {
    let p = i; for (let k = i + 1; k < 3; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-9) return null;
    for (let k = 0; k < 3; k++) if (k !== i) { const fk = M[k][i] / M[i][i]; for (let j = i; j < 4; j++) M[k][j] -= fk * M[i][j]; }
  }
  const A = M[0][3] / M[0][0], B = M[1][3] / M[1][1], Cc = M[2][3] / M[2][2];
  const x = A / 2, y = B / 2, r = Math.sqrt(Math.max(0, Cc + x * x + y * y));
  return { x, y, r };
}

// ---------------- Keeping its detail ----------------
// Paints the Moon from the original photo into the enhanced image with its own contrast
// stretch and a light sharpen, so the stretch used for faint stars doesn't burn it out.
function compositeMoon(srcCanvas, enhancedCanvas, moon) {
  const R = moon.r, pad = Math.ceil(R * 1.15) + 3;
  const x0 = Math.max(0, Math.floor(moon.x - pad)), y0 = Math.max(0, Math.floor(moon.y - pad));
  const x1 = Math.min(srcCanvas.width, Math.ceil(moon.x + pad)), y1 = Math.min(srcCanvas.height, Math.ceil(moon.y + pad));
  const w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
  const src = srcCanvas.getContext("2d", { willReadFrequently: true }).getImageData(x0, y0, w, h);
  const ectx = enhancedCanvas.getContext("2d", { willReadFrequently: true }), enh = ectx.getImageData(x0, y0, w, h);
  const s = src.data, e = enh.data, N = w * h;
  const lum = new Float32Array(N), inside = [];
  for (let i = 0; i < N; i++) {
    lum[i] = 0.2126 * s[i * 4] + 0.7152 * s[i * 4 + 1] + 0.0722 * s[i * 4 + 2];
    const x = i % w + x0 - moon.x, y = ((i / w) | 0) + y0 - moon.y;
    if (x * x + y * y < R * R * 0.9) inside.push(lum[i]);
  }
  inside.sort((a, b) => a - b);
  const lo = inside[Math.floor(inside.length * 0.02)] || 0, hi = Math.max(lo + 20, inside[Math.floor(inside.length * 0.997)] || 255);
  // Unsharp mask from a small box blur.
  const blur = new Float32Array(N), rr = Math.max(1, Math.round(R / 120));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0, n = 0;
    for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; sum += lum[yy * w + xx]; n++;
    }
    blur[y * w + x] = sum / n;
  }
  const amt = R > 30 ? 0.8 : 0.3;
  for (let i = 0; i < N; i++) {
    const x = i % w + x0 - moon.x, y = ((i / w) | 0) + y0 - moon.y, d = Math.hypot(x, y) / R;
    const a = Math.min(1, Math.max(0, (1.12 - d) / 0.12)); if (a <= 0) continue;
    const L = lum[i] + amt * (lum[i] - blur[i]);
    const t = Math.min(1, Math.max(0, (L - lo) / (hi - lo))), k = lum[i] > 0.5 ? Math.pow(t, 0.92) * 255 / lum[i] : 0;
    for (let c = 0; c < 3; c++) {
      const v = Math.min(255, s[i * 4 + c] * k * 0.97 + 4);
      e[i * 4 + c] = e[i * 4 + c] * (1 - a) + v * a;
    }
  }
  ectx.putImageData(enh, x0, y0);
}

// ---------------- Reading its surface ----------------
// Finds the Moon's rotation in the photo by matching the pattern of dark seas, then
// returns the named features that are on the sunlit part of the disc.
function readMoonSurface(moon, date) {
  if (!moon || moon.r < 40 || moon.samples.length < 200) return null;
  const sat = moon.samples.filter(s => s.lum > 250).length / moon.samples.length;
  if (sat > 0.6) return null; // burnt out: no surface detail to read
  const mb = solarSystem(date).find(b => b.kind === "moon");
  const k = mb.illum, cosPsi = 2 * k - 1, sinPsi = Math.sqrt(Math.max(0, 1 - cosPsi * cosPsi));
  const maxLum = Math.max(...moon.samples.map(s => s.lum));
  const litDir = moon.limbAngle; // y-down image angle toward the Sun, or null near full
  // Expected brightness from lighting alone (Lommel–Seeliger), so shading isn't mistaken for seas.
  const shade = (u, v) => {
    const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    if (litDir == null) return 1;
    const Lx = Math.cos(litDir) * sinPsi, Ly = Math.sin(litDir) * sinPsi, Lz = cosPsi;
    const mu0 = u * Lx + v * Ly + nz * Lz; if (mu0 <= 0) return 0;
    return mu0 / (mu0 + nz + 1e-6) * 2;
  };
  const obs = [];
  for (const s of moon.samples) {
    const I = shade(s.u, s.v);
    if (I < 0.35 || s.lum < maxLum * 0.12 || s.lum > 252) continue;
    obs.push({ u: s.u, v: s.v, a: s.lum / I });
  }
  if (obs.length < 150) return null;
  const mean = obs.reduce((t, o) => t + o.a, 0) / obs.length;
  const sd = Math.sqrt(obs.reduce((t, o) => t + (o.a - mean) ** 2, 0) / obs.length) || 1;
  const corrAt = th => {
    const { e1, e2 } = moonBasis(th);
    let sm = 0, smm = 0, smo = 0;
    for (const o of obs) {
      const m = moonAlbedo(o.u * e1[0] + o.v * e1[1], o.u * e2[0] + o.v * e2[1]);
      sm += m; smm += m * m; smo += m * (o.a - mean);
    }
    const n = obs.length, vm = smm / n - (sm / n) ** 2;
    return vm > 1e-6 ? smo / n / (Math.sqrt(vm) * sd) : 0;
  };
  // The lit side faces the Sun: lunar east when waxing, lunar west when waning.
  let lo = 0, hi = 360, step = 2;
  if (litDir != null) { const prior = (litDir + (moonWaxing(date) ? 0 : Math.PI)) * R2D; lo = prior - 40; hi = prior + 40; step = 1; }
  let best = { c: -1, th: 0 };
  for (let d = lo; d < hi; d += step) { const c = corrAt(d * D2R); if (c > best.c) best = { c, th: d * D2R }; }
  for (let d = -2; d <= 2; d += 0.5) { const c = corrAt(best.th + d * D2R); if (c > best.c) best = { c, th: best.th + d * D2R }; }
  if (best.c < (litDir != null ? 0.25 : 0.45)) return null; // a weak match is how random blotches get mistaken for seas
  const { e1, e2 } = moonBasis(best.th);
  const feats = [];
  for (const [name, type, la, lo2, dkm] of LUNAR_FEATURES) {
    const [u, v, z] = ortho(la, lo2); if (z < 0.2) continue;
    const ix = u * e1[0] + v * e2[0], iy = u * e1[1] + v * e2[1];
    if (Math.hypot(ix, iy) > 0.97 || shade(ix, iy) < 0.2) continue;
    feats.push({ name, type, lat: la, lon: lo2, diameter: dkm, x: moon.x + ix * moon.r, y: moon.y + iy * moon.r,
      rImg: Math.max(4, dkm / 2 / MOON_RADIUS_KM * moon.r * (type === "mare" ? 0.55 : 1)) });
  }
  return { rotation: best.th, confidence: best.c, features: feats };
}

// ---------------- Moon as a landmark ----------------
// The Moon's sky position (from the date) and its size in pixels fix the camera's pointing and
// zoom; only the rotation is unknown. The sunlit edge pins that down too when the Moon isn't full.
function moonAnchoredSolve(moon, detections, W, H, date) {
  if (!moon || moon.r > Math.min(W, H) * 0.12) return null;
  const ss = solarSystem(date), mb = ss.find(b => b.kind === "moon");
  if (mb.illum < 0.03) return null;
  const angR = Math.asin(MOON_RADIUS_KM / mb.distKm);
  const glare = Math.max(moon.r * 2.5, moon.r + 25);
  const pts = detections.filter(d => !d.extended && Math.hypot(d.x - moon.x, d.y - moon.y) > glare).slice(0, 40);
  if (pts.length < 2) return null;
  const B = makeBasis(mb.vec), sun = sunVector(date);
  const targets = [];
  for (const s of catalogIndex().stars) if (s.mag <= 3.6) { const t = tangent(B, s.v); if (t && Math.hypot(t[0], t[1]) < 1.8) targets.push({ t, star: s, mag: s.mag }); }
  for (const b of ss) if (b.kind === "planet" && b.mag < 2.5) { const t = tangent(B, b.vec); if (t && Math.hypot(t[0], t[1]) < 1.8) targets.push({ t, body: b, mag: b.mag }); }
  let sdu = -dot(sun, B.e), sdw = dot(sun, B.n); const sl = Math.hypot(sdu, sdw) || 1; sdu /= sl; sdw /= sl;
  const diag = Math.hypot(W, H), looseR = Math.max(6, diag * 0.015);
  const s0 = moon.r / Math.tan(angR);
  // A small, overexposed Moon looks bigger than it is (glare), so allow a smaller true scale.
  const sMin = s0 * (moon.r < 14 ? 0.2 : 0.85), sMax = s0 * 1.15;
  // Each pairing of a detected point with a catalog star or planet fixes zoom and rotation exactly,
  // because the Moon pins the centre. Every pairing is a hypothesis, verified against the rest.
  const all = [];
  for (const d of pts.slice(0, 25)) {
    const dx = d.x - moon.x, dy = moon.y - d.y, Ld = Math.hypot(dx, dy);
    for (const tg of targets) {
      const Lt = Math.hypot(tg.t[0], tg.t[1]); if (Lt < 1e-4) continue;
      const s = Ld / Lt; if (s < sMin || s > sMax) continue;
      const fov = 2 * Math.atan(W / 2 / s) * R2D; if (fov > 120 || fov < 2) continue;
      const th = Math.atan2(dy, dx) - Math.atan2(tg.t[1], tg.t[0]), a = s * Math.cos(th), b = s * Math.sin(th);
      if (moon.limbAngle != null) {
        const X = a * sdu - b * sdw, Y = b * sdu + a * sdw;
        let dA = Math.abs(Math.atan2(-Y, X) - moon.limbAngle) % (2 * Math.PI); if (dA > Math.PI) dA = 2 * Math.PI - dA;
        if (dA > 30 * D2R) continue;
      }
      const used = new Set(), m = []; let se = 0;
      for (const t2 of targets) {
        const x = moon.x + a * t2.t[0] - b * t2.t[1], y = moon.y - (b * t2.t[0] + a * t2.t[1]);
        if (x < 0 || y < 0 || x > W || y > H) continue;
        let bi = -1, bd = looseR;
        for (let q = 0; q < pts.length; q++) { if (used.has(q)) continue; const dd = Math.hypot(pts[q].x - x, pts[q].y - y); if (dd < bd) { bd = dd; bi = q; } }
        if (bi >= 0) { used.add(bi); m.push({ tg: t2, det: pts[bi] }); se += bd * bd; }
      }
      if (m.length >= 2) all.push({ fs: s / s0, deg: (th * R2D + 720) % 360, n: m.length, rms: Math.sqrt(se / m.length), m });
    }
  }
  if (!all.length) return null;
  all.sort((p, q) => q.n - p.n || p.rms - q.rms);
  const limbUsed = moon.limbAngle != null, tightR = Math.max(6, diag * 0.009);
  // Refine the leading hypotheses (matches plus the Moon itself) and judge them on a tight radius.
  const judge = h => {
    const pairs = h.m.map(x => ({ x: x.det.x, y: x.det.y, v: x.tg.star ? x.tg.star.v : x.tg.body.vec }));
    for (let i = 0; i < 3; i++) pairs.push({ x: moon.x, y: moon.y, v: mb.vec });
    const cam = fitCamera(pairs, mb.vec, W, H, 0, 4); if (!cam) return null;
    const used = new Set(), matches = [], inside = []; let se = 0, planetsHit = 0, faint = -9;
    for (const tg of targets) {
      const p = cam.project(tg.star ? tg.star.v : tg.body.vec);
      if (!p || p[0] < W * 0.03 || p[1] < H * 0.03 || p[0] > W * 0.97 || p[1] > H * 0.97) continue;
      if (Math.hypot(p[0] - moon.x, p[1] - moon.y) < glare) continue;
      inside.push(tg);
      let bi = -1, bd = tightR;
      for (let q = 0; q < pts.length; q++) { if (used.has(q)) continue; const d = Math.hypot(pts[q].x - p[0], pts[q].y - p[1]); if (d < bd) { bd = d; bi = q; } }
      if (bi < 0) continue;
      used.add(bi); se += bd * bd; faint = Math.max(faint, tg.mag); tg._hit = true;
      if (tg.star) matches.push({ star: tg.star, det: pts[bi], d: bd }); else planetsHit++;
    }
    const n = matches.length + planetsHit;
    // Completeness: objects at least as bright as the faintest match should have been found too.
    const brighter = inside.filter(tg => tg.mag <= faint), comp = brighter.length ? brighter.filter(tg => tg._hit).length / brighter.length : 0;
    inside.forEach(tg => delete tg._hit);
    return { cam, matches, planetsHit, n, comp, rms: n ? Math.sqrt(se / n) : 99 };
  };
  const judged = all.slice(0, 20).map(judge).filter(Boolean).sort((p, q) => q.n - p.n || q.comp - p.comp || p.rms - q.rms);
  if (!judged.length) return null;
  const best = judged[0];
  const differs = j => Math.acos(Math.min(1, dot(j.cam.unproject(W / 2, H / 2), best.cam.unproject(W / 2, H / 2)))) * R2D > 1 || Math.abs(j.cam.scale / best.cam.scale - 1) > 0.05;
  const rivalN = Math.max(0, ...judged.filter(differs).map(j => j.n));
  const ok = (best.n >= 3 && best.comp >= 0.6 && best.rms < tightR * 0.45 && (limbUsed ? rivalN < best.n : rivalN <= best.n - 2)) ||
             (best.n === 2 && limbUsed && best.comp >= 0.99 && best.rms < tightR * 0.3 && rivalN <= 1);
  if (!ok) return null;
  return { camera: best.cam, matches: best.matches, rms: best.rms, anchoredOnMoon: true, planetsHit: best.planetsHit };
}

// ---------------- Rendering (for the simulated samples) ----------------
function vnoise(x, y) {
  const h = (a, b) => { let t = Math.imul(a * 73856093 ^ b * 19349663, 1274126177); t ^= t >>> 15; return ((t >>> 0) % 10000) / 10000; };
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}
// Paints a physically lit Moon into float RGB buffers. th: lunar north angle in the image;
// litDir: y-down image angle toward the Sun; illum: lit fraction; gain: exposure.
function paintMoon(buf, W, H, cx, cy, R, th, litDir, illum, gain, glare) {
  const { e1, e2 } = moonBasis(th);
  const cosPsi = 2 * illum - 1, sinPsi = Math.sqrt(Math.max(0, 1 - cosPsi * cosPsi));
  const Lx = Math.cos(litDir) * sinPsi, Ly = Math.sin(litDir) * sinPsi, Lz = cosPsi;
  const ext = R * (glare ? 6 : 1.02);
  const x0 = Math.max(0, Math.floor(cx - ext)), x1 = Math.min(W - 1, Math.ceil(cx + ext));
  const y0 = Math.max(0, Math.floor(cy - ext)), y1 = Math.min(H - 1, Math.ceil(cy + ext));
  const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const u = (x + 0.5 - cx) / R, v = (y + 0.5 - cy) / R, r2 = u * u + v * v, p = y * W + x;
    let val = 0;
    if (r2 <= 1) {
      const nz = Math.sqrt(1 - r2);
      const mu0 = u * Lx + v * Ly + nz * Lz;
      let lu = u * e1[0] + v * e1[1], lv = u * e2[0] + v * e2[1];
      // Warp the lookup with smooth noise so sea edges are ragged rather than circular.
      const wu = vnoise(lu * 7, lv * 7) - 0.5 + (vnoise(lu * 19 + 3, lv * 19) - 0.5) * 0.4, wv = vnoise(lu * 7 + 11, lv * 7 + 5) - 0.5;
      let alb = moonAlbedo(lu + wu * 0.07, lv + wv * 0.07) * (0.94 + 0.12 * vnoise(lu * 30, lv * 30));
      const cr = hash(Math.round(lu * 90), Math.round(lv * 90)), cr2 = hash(Math.round(lu * 260) + 7, Math.round(lv * 260));
      alb *= 0.92 + 0.1 * cr + 0.06 * cr2;
      val = mu0 > 0 ? alb * mu0 / (mu0 + nz + 1e-6) * 2 : 0.012 * alb;
      val *= gain;
      const edge = Math.min(1, (1 - Math.sqrt(r2)) * R); val *= Math.max(0, edge);
    }
    if (glare) { const d = Math.sqrt(r2); if (d > 0.9) val += glare * Math.exp(-(d - 0.9) * 1.6) * Math.min(1, illum * 2.5); }
    buf[0][p] += val * 0.98; buf[1][p] += val * 0.97; buf[2][p] += val * 0.92;
  }
}
