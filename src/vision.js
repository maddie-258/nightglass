// ---------------------------------------------------------------------------
// Image processing: background (light pollution) removal, denoising,
// a colour-preserving asinh stretch, and star detection.
// ---------------------------------------------------------------------------
const MAX_SIDE = 2000;

async function fileToCanvas(source) {
  let bmp;
  if (source instanceof HTMLCanvasElement) bmp = source;
  else {
    try { bmp = await createImageBitmap(source, { imageOrientation: "from-image" }); }
    catch { bmp = await new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = rej; img.src = URL.createObjectURL(source); }); }
  }
  const w0 = bmp.width, h0 = bmp.height, s = Math.min(1, MAX_SIDE / Math.max(w0, h0));
  const c = document.createElement("canvas");
  c.width = Math.round(w0 * s); c.height = Math.round(h0 * s);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

function percentile(arr, p) {
  const a = Float32Array.from(arr).sort();
  return a[Math.min(a.length - 1, Math.max(0, Math.floor(p * (a.length - 1))))];
}

// Estimate a smooth sky background per channel from a coarse grid of low percentiles.
function estimateBackground(data, W, H) {
  const gx = 40, gy = Math.max(10, Math.round(40 * H / W));
  const cw = W / gx, ch = H / gy;
  const grid = [new Float32Array(gx * gy), new Float32Array(gx * gy), new Float32Array(gx * gy)];
  const step = Math.max(1, Math.floor(Math.sqrt(cw * ch / 900)));
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    const r = [], g = [], b = [];
    for (let y = Math.floor(j * ch); y < Math.floor((j + 1) * ch); y += step)
      for (let x = Math.floor(i * cw); x < Math.floor((i + 1) * cw); x += step) {
        const k = (y * W + x) * 4; r.push(data[k]); g.push(data[k + 1]); b.push(data[k + 2]);
      }
    grid[0][j * gx + i] = percentile(r, 0.6); grid[1][j * gx + i] = percentile(g, 0.6); grid[2][j * gx + i] = percentile(b, 0.6);
  }
  // Replace cells far brighter than their neighbours (the Moon, a streetlight) with the local median.
  for (let c = 0; c < 3; c++) {
    const src = grid[c].slice();
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
      const v = [];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = Math.min(gx - 1, Math.max(0, i + di)), jj = Math.min(gy - 1, Math.max(0, j + dj));
        v.push(src[jj * gx + ii]);
      }
      v.sort((p, q) => p - q); const cur = src[j * gx + i]; if (cur > v[4] * 1.4 + 12) grid[c][j * gx + i] = v[4];
    }
  }
  return { grid, gx, gy, cw, ch };
}

function bgAt(bg, c, x, y) {
  const fx = Math.min(bg.gx - 1.0001, Math.max(0, x / bg.cw - 0.5)), fy = Math.min(bg.gy - 1.0001, Math.max(0, y / bg.ch - 0.5));
  const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, g = bg.grid[c], gx = bg.gx;
  const i1 = Math.min(bg.gx - 1, i + 1), j1 = Math.min(bg.gy - 1, j + 1);
  return (g[j * gx + i] * (1 - u) + g[j * gx + i1] * u) * (1 - v) + (g[j1 * gx + i] * (1 - u) + g[j1 * gx + i1] * u) * v;
}

// Returns {enhanced: canvas, lum: Float32Array (background-subtracted, denoised), sigma, W, H}
async function enhanceImage(srcCanvas, onStep) {
  const W = srcCanvas.width, H = srcCanvas.height, N = W * H;
  const ctx = srcCanvas.getContext("2d", { willReadFrequently: true });
  const src = ctx.getImageData(0, 0, W, H).data;

  onStep && onStep("bg");
  await tick();
  const bg = estimateBackground(src, W, H);
  // Background-subtracted channels.
  const R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N);
  const rowBg = [new Float32Array(W), new Float32Array(W), new Float32Array(W)];
  for (let y = 0; y < H; y++) {
    if (y % 8 === 0) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) rowBg[c][x] = bgAt(bg, c, x, y);
    for (let x = 0; x < W; x++) {
      const p = y * W + x, k = p * 4;
      R[p] = src[k] - rowBg[0][x]; G[p] = src[k + 1] - rowBg[1][x]; B[p] = src[k + 2] - rowBg[2][x];
    }
  }

  onStep && onStep("denoise");
  await tick();
  // Separable [1 2 1] blur, then blend: blurred in the background, original on stars.
  const blur = ch => {
    const t = new Float32Array(N), o = new Float32Array(N);
    for (let y = 0; y < H; y++) { const r = y * W; t[r] = ch[r]; t[r + W - 1] = ch[r + W - 1];
      for (let x = 1; x < W - 1; x++) t[r + x] = (ch[r + x - 1] + 2 * ch[r + x] + ch[r + x + 1]) * 0.25; }
    o.set(t.subarray(0, W)); o.set(t.subarray(N - W), N - W);
    for (let y = 1; y < H - 1; y++) { const r = y * W; for (let x = 0; x < W; x++) o[r + x] = (t[r + x - W] + 2 * t[r + x] + t[r + x + W]) * 0.25; }
    return o;
  };
  const Rb = blur(R), Gb = blur(G), Bb = blur(B);
  // Unsmoothed luminance, kept to tell hot pixels (one bright pixel) from stars (light spread over neighbours).
  const lumRaw = new Float32Array(N);
  for (let p = 0; p < N; p++) lumRaw[p] = 0.2126 * R[p] + 0.7152 * G[p] + 0.0722 * B[p];
  const lumB = new Float32Array(N);
  for (let p = 0; p < N; p++) lumB[p] = 0.2126 * Rb[p] + 0.7152 * Gb[p] + 0.0722 * Bb[p];
  // Robust noise estimate from the median absolute deviation of the blurred luminance.
  const sample = new Float32Array(Math.min(N, 60000));
  // Evenly spread sample (no randomness, so the same photo always gives the same result).
  for (let i = 0; i < sample.length; i++) sample[i] = lumB[Math.floor((i * 2654435761 % 4294967296) / 4294967296 * N)];
  const med = percentile(sample, 0.5);
  const dev = sample.map(v => Math.abs(v - med));
  const sigma = Math.max(0.35, percentile(dev, 0.5) * 1.4826);
  const lum = new Float32Array(N);
  for (let p = 0; p < N; p++) {
    const w = Math.min(1, Math.max(0, (lumB[p] - med - 2 * sigma) / (4 * sigma))); // 0 = sky, 1 = star
    R[p] = Rb[p] + (R[p] - Rb[p]) * w; G[p] = Gb[p] + (G[p] - Gb[p]) * w; B[p] = Bb[p] + (B[p] - Bb[p]) * w;
    lum[p] = lumB[p] - med;
  }

  onStep && onStep("stretch");
  await tick();
  // The picture you see: the original photo, lightly denoised, with a curve that only ever brightens.
  // Nothing is subtracted, so soft glows (nebulae, the Milky Way, galaxy halos) are kept and lifted.
  // (The background-corrected copy above is used only for finding stars, never shown.)
  const L0 = new Float32Array(N), C = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
  for (let y = 0; y < H; y++) {
    if (y % 8 === 0) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) rowBg[c][x] = bgAt(bg, c, x, y);
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      // Denoised channel = denoised background-corrected value + the background put back.
      const r = Math.max(0, R[p] + rowBg[0][x]), g = Math.max(0, G[p] + rowBg[1][x]), b2 = Math.max(0, B[p] + rowBg[2][x]);
      C[0][p] = r; C[1][p] = g; C[2][p] = b2;
      L0[p] = 0.2126 * r + 0.7152 * g + 0.0722 * b2;
    }
  }
  // Sky level on a very coarse 6×4 grid: it follows light-pollution gradients across the frame but
  // is far too coarse to mistake a nebula or galaxy for sky.
  const coarseRGB = { gx: 6, gy: 4, cw: W / 6, ch: H / 4, grid: [new Float32Array(24), new Float32Array(24), new Float32Array(24)] };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const v = [[], [], []];
    for (let y = Math.floor(j * coarseRGB.ch); y < Math.floor((j + 1) * coarseRGB.ch); y += 4)
      for (let x = Math.floor(i * coarseRGB.cw); x < Math.floor((i + 1) * coarseRGB.cw); x += 4) { const p = y * W + x; v[0].push(C[0][p]); v[1].push(C[1][p]); v[2].push(C[2][p]); }
    for (let c = 0; c < 3; c++) coarseRGB.grid[c][j * 6 + i] = percentile(v[c], 0.4);
  }
  // Brighten only what stands above the sky: faint excess about 3.5× brighter, bright stars eased
  // toward white. The sky itself (light pollution included) is left as photographed.
  const beta = 12, asB = Math.asinh(beta), satBoost = 1.25;
  const out = new ImageData(W, H), od = out.data, sky = [new Float32Array(W), new Float32Array(W), new Float32Array(W)];
  for (let y = 0; y < H; y++) {
    if (y % 8 === 0) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) sky[c][x] = bgAt(coarseRGB, c, x, y);
    for (let x = 0; x < W; x++) {
      const p = y * W + x, k = p * 4, o0 = src[k], o1 = src[k + 1], o2 = src[k + 2];
      const e = [C[0][p] - sky[0][x], C[1][p] - sky[1][x], C[2][p] - sky[2][x]];
      const eL = 0.2126 * e[0] + 0.7152 * e[1] + 0.0722 * e[2];
      let r = o0, g = o1, b2 = o2;
      if (eL > 0) {
        const skyL = 0.2126 * sky[0][x] + 0.7152 * sky[1][x] + 0.0722 * sky[2][x], room = Math.max(1, 255 - skyL);
        const f = (room * Math.asinh(beta * eL / room) / asB) / eL; // how much to multiply the excess
        const m = (e[0] + e[1] + e[2]) / 3;
        r = sky[0][x] + (m + (e[0] - m) * satBoost) * f; g = sky[1][x] + (m + (e[1] - m) * satBoost) * f; b2 = sky[2][x] + (m + (e[2] - m) * satBoost) * f;
        const mx = Math.max(r, g, b2);
        if (mx > 255) { const sc = 255 / mx; r *= sc; g *= sc; b2 *= sc; }
      }
      // Never darker than the photo you took.
      od[k] = Math.max(o0, r); od[k + 1] = Math.max(o1, g); od[k + 2] = Math.max(o2, b2); od[k + 3] = 255;
    }
  }
  const enhanced = document.createElement("canvas");
  enhanced.width = W; enhanced.height = H;
  enhanced.getContext("2d").putImageData(out, 0, 0);
  // For finding glows: only a very gentle, large-scale sky level is removed (a gradient across the
  // whole frame), so nebulae and the Milky Way survive.
  const coarse = { gx: 6, gy: 4, cw: W / 6, ch: H / 4, grid: [new Float32Array(24)] };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
    const v = [];
    for (let y = Math.floor(j * coarse.ch); y < Math.floor((j + 1) * coarse.ch); y += 4)
      for (let x = Math.floor(i * coarse.cw); x < Math.floor((i + 1) * coarse.cw); x += 4) v.push(L0[y * W + x]);
    coarse.grid[0][j * 6 + i] = percentile(v, 0.1);
  }
  const lumGlow = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; lumGlow[p] = L0[p] - bgAt(coarse, 0, x, y); }
  // Where the photo itself is burnt out to white: the cores of bright stars.
  const burnt = new Uint8Array(N);
  for (let p = 0; p < N; p++) burnt[p] = Math.max(src[p * 4], src[p * 4 + 1], src[p * 4 + 2]) >= 250 ? 1 : 0;
  return { enhanced, lum, lumGlow, sigma, W, H, sat: burnt, raw: lumRaw };
}

// Local maxima above k·sigma, measured with a small aperture.
function detectStars(lum, W, H, sigma, sat, raw) {
  let found = [];
  for (const k of [6, 4.5, 3.5]) {
    found = findPeaks(lum, W, H, sigma * k, sigma, sat, raw);
    if (found.filter(d => !d.extended).length >= 12) break;
  }
  found.sort((a, b) => b.flux - a.flux);
  return [...found.filter(d => !d.extended).slice(0, 120), ...found.filter(d => d.extended).slice(0, 10)];
}

function findPeaks(lum, W, H, thr, sigma, sat, raw) {
  const R = 3, out = [], m = 9;
  for (let y = m; y < H - m; y++) {
    const row = y * W;
    for (let x = m; x < W - m; x++) {
      const v = lum[row + x];
      if (v < thr) continue;
      let isMax = true;
      for (let dy = -R; dy <= R && isMax; dy++) for (let dx = -R; dx <= R; dx++) {
        if (!dx && !dy) continue;
        const q = lum[row + dy * W + x + dx];
        if (q > v || (q === v && (dy < 0 || (dy === 0 && dx < 0)))) { isMax = false; break; }
      }
      if (!isMax) continue;
      // Local background from a ring around the peak. A big saturated star is flat-topped and wide,
      // so widen the ring until it reaches the sky around the star.
      // Only a saturated star (flat top) is allowed a wide halo and the wider sky rings; a smooth
      // unsaturated hump (glow along a tree line) is judged like a normal small star.
      let flat = 0;
      if (sat) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) flat += sat[row + dy * W + x + dx];
      let lb = 0, rr0 = 0;
      for (const rr of flat >= 4 ? [7, 11, 16, 23] : [7]) {
        const ring = [];
        for (let a = 0; a < 24; a++) {
          const ang = a * Math.PI / 12, r2 = rr + (a % 3);
          const yy = Math.min(H - 1, Math.max(0, y + Math.round(Math.sin(ang) * r2))), xx = Math.min(W - 1, Math.max(0, x + Math.round(Math.cos(ang) * r2)));
          ring.push(lum[yy * W + xx]);
        }
        ring.sort((p, q) => p - q);
        const l = ring[11], spread = ring[20] - ring[3];
        if (v - l < thr) continue;
        // Lopsided surroundings mean the ring cut through the star's own edge (try wider) or an edge
        // like a tree line; a very bright peak may still sit in uneven nebulosity.
        const strong = v - l > 25 * sigma;
        if (spread > Math.max((strong ? 0.95 : 0.45) * (v - l), 5 * sigma)) continue;
        lb = l; rr0 = rr; break;
      }
      if (!rr0) continue;
      // Centroid over the star's core, wider for big stars.
      const cw = rr0 > 7 ? Math.round(rr0 * 0.6) : 2;
      let sx = 0, sy = 0, sf = 0, nb = 0;
      for (let dy = -cw; dy <= cw; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue;
        for (let dx = -cw; dx <= cw; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue;
          const q = Math.max(0, lum[yy * W + xx] - lb);
          sx += q * dx; sy += q * dy; sf += q;
          if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx || dy) && q > thr * 0.35) nb++; } }
      if (nb < 2 || sf <= 0) continue; // single hot pixel
      // Hot pixel: in the unsmoothed photo, one bright pixel whose neighbours are all far dimmer.
      if (raw) {
        let hp = -Infinity, hx = x, hy = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = raw[(y + dy) * W + x + dx]; if (q > hp) { hp = q; hx = x + dx; hy = y + dy; } }
        let nsum = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) nsum += raw[(hy + dy) * W + hx + dx];
        if (hp > 6 * sigma && nsum / 8 < 0.22 * hp) continue;
      }
      // A star's bright core is round; a band (horizon glow, a rooftop edge) is long and thin.
      // Measure the shape of the part brighter than half the peak.
      {
        const half = 0.5 * (v - lb), rw = Math.max(3, rr0);
        let w0 = 0, mx = 0, my = 0, cxx = 0, cyy = 0, cxy = 0;
        for (let dy = -rw; dy <= rw; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue;
          for (let dx = -rw; dx <= rw; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue;
            const q = lum[yy * W + xx] - lb - half; if (q <= 0) continue;
            w0 += q; mx += q * dx; my += q * dy; cxx += q * dx * dx; cyy += q * dy * dy; cxy += q * dx * dy; } }
        if (w0 > 0) {
          mx /= w0; my /= w0; cxx = cxx / w0 - mx * mx; cyy = cyy / w0 - my * my; cxy = cxy / w0 - mx * my;
          const tr = cxx + cyy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - (cxx * cyy - cxy * cxy)));
          const l1 = tr / 2 + disc, l2 = Math.max(0.05, tr / 2 - disc);
          if (l1 > 1.5 && Math.sqrt(l1 / l2) > 2.5) continue;
        }
      }
      let area = 0;
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (lum[row + dy * W + x + dx] - lb > (v - lb) * 0.5) area++;
      // Big saturated stars fill the small window, so measure their real size and brightness over a
      // wider one. Only blobs much bigger than a bright star (the Moon, a streetlight) count as extended.
      let extended = false, flux = sf;
      if (area > 60) {
        let big = 0, fl = 0;
        for (let dy = -21; dy <= 21; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue;
          for (let dx = -21; dx <= 21; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue;
            const q = lum[yy * W + xx] - lb; if (q > (v - lb) * 0.5) big++; if (q > 0 && dx * dx + dy * dy <= 441) fl += q; } }
        extended = big > 1250; // wider than ~40 px
        if (flat >= 4) flux = Math.max(sf, fl); // only burnt-out stars get credit for their wide halo
      }
      out.push({ x: x + sx / sf, y: y + sy / sf, flux, peak: v - lb, bg: lb, area, extended, size: rr0 });
    }
  }
  // Merge peaks closer than 5 px (keep the brighter).
  out.sort((a, b) => b.flux - a.flux);
  const kept = [];
  for (const p of out) if (!kept.some(q => Math.hypot(q.x - p.x, q.y - p.y) < (q.extended ? 30 : Math.max(5, q.size || 0)))) kept.push(p); // one detection per star, even a big one
  return kept;
}

// Long, thin streaks: satellites, aircraft or meteors crossing during the exposure.
// Works on a 2× downsampled mask; returns [{x1, y1, x2, y2, length, width}].
function detectTrails(lum, W, H, sigma, avoid) {
  const f = 2, w = Math.floor(W / f), h = Math.floor(H / f), thr = sigma * 3.5;
  const m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = -1e9;
    for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) v = Math.max(v, lum[(y * f + dy) * W + x * f + dx]);
    if (v > thr) m[y * w + x] = 1;
  }
  const seen = new Uint8Array(w * h), out = [], diag = Math.hypot(W, H);
  for (let i = 0; i < w * h; i++) {
    if (!m[i] || seen[i]) continue;
    const stack = [i], px = []; seen[i] = 1;
    while (stack.length && px.length < 40000) {
      const p = stack.pop(); px.push(p);
      const x = p % w, y = (p / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const q = yy * w + xx; if (m[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
      }
    }
    if (px.length < 20) continue;
    let sx = 0, sy = 0; for (const p of px) { sx += p % w; sy += (p / w) | 0; }
    const mx = sx / px.length, my = sy / px.length;
    let cxx = 0, cyy = 0, cxy = 0;
    for (const p of px) { const dx = p % w - mx, dy = ((p / w) | 0) - my; cxx += dx * dx; cyy += dy * dy; cxy += dx * dy; }
    cxx /= px.length; cyy /= px.length; cxy /= px.length;
    const tr = cxx + cyy, det = cxx * cyy - cxy * cxy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
    const l1 = tr / 2 + disc, l2 = Math.max(0.01, tr / 2 - disc);
    const length = Math.sqrt(12 * l1) * f, width = Math.sqrt(12 * l2) * f;
    if (length < Math.max(60, diag * 0.05) || length / width < 7 || width > 9) continue;
    const ang = 0.5 * Math.atan2(2 * cxy, cxx - cyy), ux = Math.cos(ang), uy = Math.sin(ang);
    const cx = mx * f + f / 2, cy = my * f + f / 2;
    if (avoid && avoid(cx, cy)) continue;
    out.push({ x1: cx - ux * length / 2, y1: cy - uy * length / 2, x2: cx + ux * length / 2, y2: cy + uy * length / 2, length, width });
  }
  return out;
}
function distToSegment(px, py, t) {
  const dx = t.x2 - t.x1, dy = t.y2 - t.y1, L2 = dx * dx + dy * dy || 1;
  const k = Math.max(0, Math.min(1, ((px - t.x1) * dx + (py - t.y1) * dy) / L2));
  return Math.hypot(px - t.x1 - k * dx, py - t.y1 - k * dy);
}

// Soft, extended glows: galaxies, nebulae, star clusters, the Milky Way.
// Works on a downsampled, star-removed copy of the background-subtracted luminance.
// Returns [{x, y, a, b, ang, area, peak, conc, edge}] in full-resolution pixels, brightest first.
function detectExtended(lum, W, H, sigma, avoid) {
  const f = Math.max(2, Math.ceil(Math.max(W, H) / 360)), w = Math.floor(W / f), h = Math.floor(H / f);
  const A = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let dy = 0; dy < f; dy++) { const r = (y * f + dy) * W + x * f; for (let dx = 0; dx < f; dx++) s += lum[r + dx]; }
    A[y * w + x] = s / (f * f);
  }
  // A 5×5 median removes stars (points) but keeps anything wider than a few cells.
  const M = new Float32Array(w * h), win = new Float32Array(25);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = Math.min(w - 1, Math.max(0, x + dx)), yy = Math.min(h - 1, Math.max(0, y + dy)); win[n++] = A[yy * w + xx];
    }
    win.sort(); M[y * w + x] = win[12];
  }
  const sm = Float32Array.from(M).sort(), med = sm[sm.length >> 1];
  const dev = Float32Array.from(M, v => Math.abs(v - med)).sort(), sd = Math.max(1e-3, dev[dev.length >> 1] * 1.4826);
  const thr = med + 3.5 * sd;
  const seen = new Uint8Array(w * h), out = [];
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || M[i] < thr) continue;
    const stack = [i], px = []; seen[i] = 1;
    while (stack.length) {
      const p = stack.pop(); px.push(p);
      const x = p % w, y = (p / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const q = yy * w + xx; if (!seen[q] && M[q] >= thr) { seen[q] = 1; stack.push(q); }
      }
    }
    if (px.length < 10) continue;
    let sw = 0, sx = 0, sy = 0, peak = 0, pk = 0, edge = 0;
    for (const p of px) {
      const v = M[p] - thr + sd, x = p % w, y = (p / w) | 0;
      sw += v; sx += v * x; sy += v * y; if (M[p] > peak) { peak = M[p]; pk = p; }
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge++;
    }
    const mx = sx / sw, my = sy / sw;
    let cxx = 0, cyy = 0, cxy = 0;
    for (const p of px) { const v = M[p] - thr + sd, dx = p % w - mx, dy = ((p / w) | 0) - my; cxx += v * dx * dx; cyy += v * dy * dy; cxy += v * dx * dy; }
    cxx /= sw; cyy /= sw; cxy /= sw;
    const tr = cxx + cyy, det = cxx * cyy - cxy * cxy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
    const l1 = tr / 2 + disc, l2 = Math.max(0.05, tr / 2 - disc);
    // Concentration: share of the light within the inner third of the ellipse (a bright core says galaxy or globular).
    const a = 2 * Math.sqrt(l1), b = 2 * Math.sqrt(l2), ang = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
    let inner = 0;
    for (const p of px) {
      const dx = p % w - mx, dy = ((p / w) | 0) - my, u = dx * Math.cos(ang) + dy * Math.sin(ang), v2 = -dx * Math.sin(ang) + dy * Math.cos(ang);
      if ((u / a) ** 2 + (v2 / b) ** 2 < 1 / 9) inner += M[p] - thr + sd;
    }
    const cx = (mx + 0.5) * f, cy = (my + 0.5) * f;
    if (avoid && avoid(cx, cy)) continue;
    if ((peak - med) / sd < 6) continue; // too faint to trust
    out.push({ x: cx, y: cy, a: a * f * 1.15, b: b * f * 1.15, ang, area: px.length * f * f, peak: (peak - med) / sd, peakLum: peak,
      conc: inner / sw, edge: edge / px.length, peakX: (pk % w + 0.5) * f, peakY: (((pk / w) | 0) + 0.5) * f });
  }
  out.sort((p, q) => q.area * q.peak - p.area * p.peak);
  // Merge pieces of one object (a core and a ring of arms, bright knots) into the bigger piece.
  const inside = (A, x, y, k) => { const dx = x - A.x, dy = y - A.y, u = dx * Math.cos(A.ang) + dy * Math.sin(A.ang), v = -dx * Math.sin(A.ang) + dy * Math.cos(A.ang); return (u / (A.a * k)) ** 2 + (v / (A.b * k)) ** 2 < 1; };
  const merged = [];
  for (const c of out.sort((p, q) => q.area - p.area)) {
    const host = merged.find(A => inside(A, c.x, c.y, 0.9) || inside(c, A.x, A.y, 0.9) || Math.hypot(A.x - c.x, A.y - c.y) < 0.6 * (A.a + c.a));
    if (!host) { merged.push({ ...c }); continue; }
    const d = Math.hypot(c.x - host.x, c.y - host.y);
    host.a = Math.max(host.a, c.a, d + c.b); host.b = Math.max(host.b, Math.min(c.b, host.a));
    if (c.peak > host.peak) { host.peak = c.peak; host.peakX = c.peakX; host.peakY = c.peakY; host.x = (host.x + c.x) / 2; host.y = (host.y + c.y) / 2; }
    host.conc = Math.max(host.conc, c.conc); host.area += c.area;
  }
  merged.sort((p, q) => q.area * q.peak - p.area * p.peak);
  return merged.slice(0, 8);
}
// True if a point lies within an extended object's ellipse (scaled by k).
function inEllipse(c, x, y, k = 1) {
  const dx = x - c.x, dy = y - c.y, u = dx * Math.cos(c.ang) + dy * Math.sin(c.ang), v = -dx * Math.sin(c.ang) + dy * Math.cos(c.ang);
  return (u / (c.a * k)) ** 2 + (v / (c.b * k)) ** 2 < 1;
}

const tick = () => new Promise(r => setTimeout(r, 0));
