// ---------------------------------------------------------------------------
// App: screens, viewer, overlay, detail pages, sample sky.
// ---------------------------------------------------------------------------
const KINDS = {
  star:    { label: "Star",          plural: "Stars",            color: "var(--c-star)",    hex: "#ffcd6b" },
  planet:  { label: "Planet",        plural: "Planets",          color: "var(--c-planet)",  hex: "#4fd6cd" },
  moon:    { label: "Moon",          plural: "Moon",             color: "var(--c-moon)",    hex: "#dde3ee" },
  galaxy:  { label: "Galaxy",        plural: "Galaxies",         color: "var(--c-galaxy)",  hex: "#b592ff" },
  nebula:  { label: "Nebula",        plural: "Nebulae",          color: "var(--c-nebula)",  hex: "#ff7eab" },
  cluster: { label: "Star cluster",  plural: "Star clusters",    color: "var(--c-cluster)", hex: "#98e27c" },
  feature: { label: "Lunar feature", plural: "On the Moon",      color: "var(--c-feature)", hex: "#e9d9b4" },
  comet:   { label: "Comet",         plural: "Comets",           color: "var(--c-comet)",   hex: "#9ff0c9" },
  trail:   { label: "Light trail",   plural: "Light trails",     color: "var(--c-trail)",   hex: "#8fb8ff" },
  unknown: { label: "Unidentified",  plural: "Unidentified points", color: "var(--c-unknown)", hex: "#8b95b3" },
};
const KIND_ORDER = ["moon", "feature", "planet", "galaxy", "nebula", "cluster", "comet", "star", "trail", "unknown"];

const CON_MYTH = {
  Ori:["Greece","Orion, a giant hunter. Killed by a scorpion, he was set opposite Scorpius so the two never share the sky."],
  UMa:["Greece","Callisto, turned into a bear by Hera and lifted into the sky by Zeus."],
  UMi:["Greece","Arcas, Callisto's son, placed beside his mother as the Little Bear."],
  Cas:["Greece","Queen Cassiopeia, condemned to circle the pole on her throne for boasting about her beauty."],
  Cep:["Greece","King Cepheus of Aethiopia, husband of Cassiopeia and father of Andromeda."],
  Cyg:["Greece","A swan, often Zeus in disguise, flying down the Milky Way."],
  Lyr:["Greece","The lyre of Orpheus, whose music could charm stones and soften the god of the underworld."],
  Aql:["Greece","The eagle that carried Zeus's thunderbolts."],
  Sco:["Greece","The scorpion that killed Orion. In Polynesia it is Māui's fishhook."],
  Sgr:["Greece","A centaur archer, aiming his arrow at the heart of the Scorpion."],
  Leo:["Greece","The Nemean lion, whose hide no weapon could pierce, killed by Heracles in his first labour."],
  Gem:["Greece","The twins Castor and Pollux, protectors of sailors."],
  Tau:["Greece","Zeus in the form of a white bull, who carried Europa across the sea to Crete."],
  CMa:["Greece","Laelaps, a hunting dog so fast that no prey could escape it, or Orion's larger hound."],
  CMi:["Greece","The smaller of Orion's two hunting dogs."],
  Peg:["Greece","The winged horse that sprang from Medusa's neck when Perseus beheaded her."],
  And:["Greece","Princess Andromeda, chained to a rock as an offering to a sea monster and rescued by Perseus."],
  Per:["Greece","Perseus, holding the head of Medusa."],
  Aur:["Greece","The charioteer, often Erichthonius, the legendary king of Athens who invented the four-horse chariot."],
  Boo:["Greece","The herdsman who drives the Great Bear around the pole."],
  Cru:["Southern Hemisphere","The Southern Cross. To Māori it is Te Punga, the anchor of the great sky canoe."],
  Cen:["Greece","Chiron, the wise centaur who tutored heroes."],
  Crv:["Greece","Apollo's crow, punished for lying and set in the sky beside a cup it can never drink from."],
  Her:["Greece","Heracles, the hero of the twelve labours."],
  Vir:["Greece","Usually Demeter or her daughter Persephone, holding an ear of wheat."],
  Car:["Greece","The keel of the Argo, the ship of Jason and the Argonauts."],
  Vel:["Greece","The sails of the Argo."],
  Pup:["Greece","The stern of the Argo."],
  Oph:["Greece","Asclepius, the healer, holding a serpent."],
  Dra:["Greece","Ladon, the dragon guarding the golden apples of the Hesperides."],
  Lib:["Rome","The scales of justice, held by the goddess Astraea."],
  Aqr:["Greece","Ganymede, cupbearer to the gods, pouring water from a jar."],
  Cap:["Mesopotamia","A sea-goat, linked with Enki (Ea), god of fresh water and wisdom."],
  Ari:["Greece","The ram with the golden fleece sought by Jason."],
  Eri:["Greece","The river into which Phaethon fell after driving the Sun's chariot."],
  Lep:["Greece","A hare, fleeing from Orion's dogs."],
  Col:["Greece","The dove Noah sent from the ark, or the dove that guided the Argo."],
  Gru:["Modern","A crane, one of the southern constellations named by Dutch navigators around 1600."],
  Pav:["Modern","A peacock, named by Dutch navigators around 1600."],
  TrA:["Modern","The Southern Triangle, charted by navigators in the 1500s."],
  Cet:["Greece","The sea monster sent to devour Andromeda."],
  PsA:["Greece","The southern fish, drinking the water poured by Aquarius."],
  Ser:["Greece","The serpent held by Ophiuchus."],
  CrB:["Greece","The crown of Ariadne, thrown into the sky by Dionysus."],
  CVn:["Modern","The hunting dogs of Boötes, added by Johannes Hevelius in 1687."],
  Tri:["Greece","A triangle, sometimes linked with the Nile delta or the island of Sicily."],
  Phe:["Modern","The phoenix, the bird reborn from its ashes."],
  Tuc:["Modern","A toucan, named by Dutch navigators around 1600."],
  Hyi:["Modern","The lesser water snake, a southern constellation from about 1600."],
  Mus:["Modern","A fly, one of the southern constellations named by navigators."],
  Ara:["Greece","The altar where the gods swore allegiance before fighting the Titans."],
  Lup:["Greece","A wolf, speared by the centaur beside it."],
  Hya:["Greece","The many-headed serpent killed by Heracles."],
};

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const conName = c => CONSTELLATIONS[c] || c;
const fmtMag = m => (m < 0 ? "−" : "") + Math.abs(m).toFixed(1);

const S = {
  original: null, enhanced: null, W: 0, H: 0, detections: [], solve: null, date: new Date(), objects: [],
  view: { z: 1, tx: 0, ty: 0, fitZ: 1 }, showLabels: true, showLines: true, compare: false,
  hidden: new Set(), isSample: false, lines: [], conLabels: [],
};

// ---------------- Screens ----------------
function show(id) {
  for (const s of ["home", "working", "result", "library"]) $("#" + s).hidden = s !== id;
  if (id === "result") { fitView(); drawNow(); }
}

// ---------------- Home ----------------
function buildHome() {
  const key = ["star", "planet", "galaxy", "nebula", "cluster", "moon", "feature", "comet", "trail"].map(k =>
    `<div class="key-item" style="color:${KINDS[k].color}"><span class="ring"></span><span style="color:#c3cae0">${KINDS[k].plural}</span></div>`).join("");
  $("#homeKey").innerHTML = key + `<div class="key-item" style="color:var(--c-planet)"><span class="ring dashed"></span><span style="color:#c3cae0">Predicted position</span></div>`;
  $("#catalogLine").textContent = `Catalog · ${BSC_DATA.split("\n").length.toLocaleString()} stars · ${DSOS.length.toLocaleString()} galaxies, nebulae and clusters · 7 planets + Moon`;
  startTwinkle();
}

function startTwinkle() {
  const c = $("#sky"), ctx = c.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    stars = Array.from({ length: Math.round(c.width * c.height / 5000) }, () => ({ x: rnd() * c.width, y: rnd() * c.height * 0.8, r: (rnd() ** 3) * 1.6 * dpr + 0.3, p: rnd() * 6.28, s: 0.5 + rnd() * 1.5, t: rnd() }));
  };
  resize(); addEventListener("resize", resize);
  const frame = t => {
    if ($("#home").hidden) { requestAnimationFrame(frame); return; }
    ctx.clearRect(0, 0, c.width, c.height);
    for (const s of stars) {
      const a = reduce ? 0.7 : 0.45 + 0.55 * Math.abs(Math.sin(s.p + t / 1000 * s.s));
      ctx.fillStyle = s.t > 0.85 ? `rgba(255,214,160,${a * 0.9})` : s.t < 0.15 ? `rgba(180,200,255,${a})` : `rgba(235,238,250,${a * 0.8})`;
      ctx.beginPath(); ctx.arc(s.x, s.y * (1 - 0.15 * (s.y / c.height)), s.r, 0, 6.283); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---------------- Pipeline ----------------
async function run(source, date, isSample, entry) {
  S.isSample = isSample || false; S.date = date || new Date(); S.hidden.clear();
  S.runId = (S.runId || 0) + 1; S.ai = null; S.aiState = null; S.aiCorrections = null;
  S.entry = entry || null; S.saveState = entry ? "saved" : null; S.cameFromLibrary = !!entry; S.saveError = "";
  show("working");
  const steps = [...document.querySelectorAll("#steps li")];
  steps.forEach(li => { li.className = ""; const sm = li.querySelector("small"); if (sm) sm.textContent = ""; });
  const step = name => {
    let reached = false;
    for (const li of steps) {
      if (li.dataset.step === name) { li.className = "on"; reached = true; }
      else li.className = reached ? "" : "done";
    }
  };
  try {
    step("load");
    const canvas = await fileToCanvas(source);
    S.original = canvas; S.W = canvas.width; S.H = canvas.height;
    const sc = $("#scanCanvas"); sc.width = 480; sc.height = Math.round(480 * S.H / S.W);
    sc.getContext("2d").drawImage(canvas, 0, 0, sc.width, sc.height);
    await tick();
    const t0 = performance.now();
    const res = await enhanceImage(canvas, step);
    S.enhanced = res.enhanced;
    sc.getContext("2d").drawImage(res.enhanced, 0, 0, sc.width, sc.height);
    step("moon"); await tick();
    S.moon = findMoon(canvas);
    S.brightLight = null;
    if (S.moon && solarSystem(S.date).find(b => b.kind === "moon").illum < 0.03) { S.brightLight = S.moon; S.moon = null; } // no Moon to see at new moon
    const disc = S.moon || S.brightLight;
    step("detect"); await tick();
    const glare = d => disc && Math.hypot(d.x - disc.x, d.y - disc.y) < Math.max(disc.r * 2.5, disc.r + 25);
    S.trails = detectTrails(res.lum, res.W, res.H, res.sigma, (x, y) => glare({ x, y }));
    const allDets = detectStars(res.lum, res.W, res.H, res.sigma, res.sat, res.raw).filter(d => !S.trails.some(t => distToSegment(d.x, d.y, t) < t.width + 4));
    // Nothing shines in front of the Moon: several crisp stars inside the disc mean it's something else (a nebula, a light).
    if (disc && disc.r >= 12) {
      // Lunar peaks and craters are never brighter than the Moon's brightest ground; stars in front of a glow are.
      // Compare in the original photo, since background removal flattens a large disc.
      const src = canvas.getContext("2d", { willReadFrequently: true });
      const L = (x, y) => { const k = src.getImageData(Math.round(x), Math.round(y), 1, 1).data; return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]; };
      const vals = [];
      for (let i = 0; i < 400; i++) { const t = i * 2.399, rr = disc.r * 0.8 * Math.sqrt((i + 0.5) / 400), x = disc.x + Math.cos(t) * rr, y = disc.y + Math.sin(t) * rr;
        if (x >= 0 && y >= 0 && x < res.W && y < res.H) vals.push(L(x, y)); }
      vals.sort((p, q) => p - q);
      const litLevel = vals[Math.floor(vals.length * 0.98)] || 0;
      const front = allDets.filter(d => Math.hypot(d.x - disc.x, d.y - disc.y) < disc.r * 0.85 && d.peak > res.sigma * 8 && L(d.x, d.y) > Math.min(250, 1.3 * Math.max(litLevel, 10))).length;
      if (front >= 3) { S.moon = null; S.brightLight = null; }
    }
    const disc2 = S.moon || S.brightLight;
    const glare2 = d => disc2 && Math.hypot(d.x - disc2.x, d.y - disc2.y) < Math.max(disc2.r * 2.5, disc2.r + 25);
    const clearDets = allDets.filter(d => !glare2(d));
    S.allDets = clearDets;
    // A small bright disc could be the Moon or an overexposed bright star or planet, so keep it while solving.
    const smallDisc = disc2 && disc2.r < 12;
    // Glows (galaxies, nebulae) first: bright knots inside them aren't catalog stars.
    const rawExt = detectExtended(res.lumGlow, res.W, res.H, res.sigma, (x, y) => disc2 && Math.hypot(x - disc2.x, y - disc2.y) < Math.max(disc2.r * 3, disc2.r + 40));
    const inGlow = d => rawExt.some(c => c.area < res.W * res.H * 0.12 && inEllipse(c, d.x, d.y, 0.85));
    S.detections = (smallDisc ? allDets : clearDets).filter(d => !inGlow(d));
    $("#steps [data-step=detect] small").textContent = `${S.detections.filter(d => !d.extended).length} points`;
    step("solve"); await tick();
    const small = $("#steps [data-step=solve] small");
    // A photo with a galaxy or nebula glow may be a telescope close-up: try the faint star fields first
    // (a few seconds at most) before the wide-sky search.
    const withGlowStars0 = smallDisc ? allDets : clearDets;
    if (rawExt.some(c => c.area < res.W * res.H * 0.5) && withGlowStars0.length >= 6) {
      small.textContent = "telescope fields…";
      const d = await DeepFields.solve(withGlowStars0, S.W, S.H, null, 2500);
      if (d) { S.solve = d; S.detections = withGlowStars0; }
    }
    if (!S.solve) S.solve = await plateSolve(S.detections, S.W, S.H, p => small.textContent = Math.round(p * 100) + "%", S.date);
    // Stars embedded in a glow can be real catalog stars (the Pleiades sit inside their nebula): try again with them.
    const withGlowStars = (smallDisc ? allDets : clearDets);
    if (!S.solve && withGlowStars.length > S.detections.length) {
      const s2 = await plateSolve(withGlowStars, S.W, S.H, p => small.textContent = Math.round(p * 100) + "%", S.date);
      if (s2) { S.solve = s2; S.detections = withGlowStars; }
    }
    // Telescope close-ups: match the faint stars around the best-known galaxies, nebulae and clusters.
    if (!S.solve && withGlowStars.length >= 6) {
      small.textContent = "telescope fields…";
      const d = await DeepFields.solve(withGlowStars, S.W, S.H, p => small.textContent = "telescope fields " + Math.round(p * 100) + "%", 5000);
      if (d) { S.solve = d; S.detections = withGlowStars; }
    }
    if (!S.solve && S.moon) S.solve = moonAnchoredSolve(S.moon, clearDets, S.W, S.H, S.date);
    small.textContent = S.solve ? `${S.solve.matches.length + (S.solve.planetsHit || 0)} matched` : "no match";
    step("ephem"); await tick();
    checkMoonAgainstSky();
    if (S.moon && !S.solve && S.moon.r < 7 && S.moon.litFrac > 0.85 && solarSystem(S.date).find(b => b.kind === "moon").illum < 0.6) S.moon = null; // too small and too round for tonight's phase: a bright star or planet
    if (S.moon) S.detections = clearDets;
    $("#steps [data-step=moon] small").textContent = S.moon ? (S.moon.r > 40 ? "found, close-up" : "found") : "not in frame";
    S.moonSurface = readMoonSurface(S.moon, S.date);
    if (S.moon || S.brightLight) compositeMoon(canvas, S.enhanced, S.moon || S.brightLight);
    step("extended"); await tick();
    S.extended = rawExt.map(classifyExtended).filter(c => c.kind !== "drop");
    $("#steps [data-step=extended] small").textContent = S.extended.length ? `${S.extended.length} found` : "none";
    buildObjects();
    // Keep the progress visible for a moment so the steps can be read.
    const elapsed = performance.now() - t0;
    if (elapsed < 1400) await new Promise(r => setTimeout(r, 1400 - elapsed));
    steps.forEach(li => li.className = "done");
    renderResult();
    show("result");
    if (S.entry && S.entry.ai) { applyAi(S.entry.ai); renderResult(); draw(); } // reopened: reuse Claude's earlier answer
    else if (needsClaude()) identifyWithClaude();
    if (!S.isSample && !S.entry) saveToLibrary();
    renderSaved();
  } catch (err) {
    console.error(err);
    show("home");
    toastError("That image couldn't be read. Try a JPEG or PNG photo.");
  }
}

// If the stars fixed the pointing, the Moon must be where the ephemeris puts it; a bright disc
// anywhere else is a streetlight or similar.
function checkMoonAgainstSky() {
  if (!S.solve || !S.moon || S.solve.anchoredOnMoon) return;
  const cam = S.solve.camera, mb = solarSystem(S.date).find(b => b.kind === "moon"), p = cam.project(mb.vec);
  if (p && Math.hypot(p[0] - S.moon.x, p[1] - S.moon.y) < S.moon.r * 3 + Math.hypot(S.W, S.H) * 0.03) return;
  // Not where the Moon is. If a known star or planet sits there, it was just an overexposed one.
  const near = v => { const q = cam.project(v); return q && Math.hypot(q[0] - S.moon.x, q[1] - S.moon.y) < S.moon.r * 1.5 + 8; };
  const known = catalogIndex().stars.some(st => st.mag < 2 && near(st.v)) || solarSystem(S.date).some(b => b.kind === "planet" && near(b.vec)) ||
    DSOS.some(d => { const q = cam.project(radecToVec(d[3], d[4])); return q && Math.hypot(q[0] - S.moon.x, q[1] - S.moon.y) < S.moon.r + (d[6] / 120) * cam.scale * D2R; });
  if (!known) S.brightLight = S.moon;
  S.moon = null;
}

// Decide what kind of soft glow a detected patch is, from its size, shape, colour,
// central concentration and how many stars crowd inside it.
function classifyExtended(c) {
  const { W, H } = S, ctx = S.enhanced.getContext("2d", { willReadFrequently: true });
  const ca = Math.cos(c.ang), sa = Math.sin(c.ang);
  const at = (u, v) => [c.x + u * ca - v * sa, c.y + u * sa + v * ca];
  const mean = (k0, k1) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < 160; i++) {
      const t = i * 2.399, k = k0 + (k1 - k0) * ((i * 0.618) % 1), [x, y] = at(Math.cos(t) * c.a * k, Math.sin(t) * c.b * k);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const d = ctx.getImageData(x | 0, y | 0, 1, 1).data; r += d[0]; g += d[1]; b += d[2]; n++;
    }
    return n ? [r / n, g / n, b / n] : [0, 0, 0];
  };
  const inn = mean(0.05, 0.7), out = mean(1.3, 1.7);
  const dr = inn[0] - out[0], dg = inn[1] - out[1], db = inn[2] - out[2];
  const pts = S.detections.filter(d => !d.extended);
  const inside = pts.filter(d => { const dx = d.x - c.x, dy = d.y - c.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; return (u / c.a) ** 2 + (v / c.b) ** 2 < 1; }).length;
  const expected = pts.length * (Math.PI * c.a * c.b) / (W * H);
  const elong = c.a / Math.max(1, c.b), wide = !S.solve || S.solve.camera.fov()[0] > 20;
  // Big glows that run off the frame are either the Milky Way or sky glow; a big glow wholly inside
  // the frame (a galaxy or nebula filling a telescope view) is an object.
  const huge = c.area > W * H * 0.12 && c.edge > 0.02, band = elong > 5 && c.a > W * 0.3;
  const horizonGlow = (band || huge) && c.y > H * 0.7 && Math.abs(Math.sin(c.ang)) < 0.26; // flat and low in the frame
  let kind;
  if (horizonGlow) kind = "drop";
  else if ((huge || band) && wide) {
    if (S.solve) { const v = S.solve.camera.unproject(c.x, c.y), b = Math.asin(Math.max(-1, Math.min(1, dot(v, NGP)))) * R2D; kind = Math.abs(b) < 25 ? "milkyway" : "drop"; }
    else kind = elong > 2.2 ? "milkyway" : "drop"; // a big round glow running off the frame is usually light pollution
  } else if (c.edge > 0.2 && c.area < W * H * 0.12) kind = "drop"; // a small glow hugging the frame edge: vignetting
  else if (starLit(c) && c.a < Math.hypot(W, H) * 0.08) kind = "drop"; // glare around a bright star
  else if (starLit(c)) kind = "nebula"; // a glow centred on a much brighter star is starlight on dust, not a galaxy
  else if (inside >= 12 && inside > expected * 4) kind = "cluster";
  else if (dr > 6 && dr > 1.5 * dg && dr > db) kind = "nebula"; // pink-red hydrogen glow (a galaxy's yellow core has strong green too)
  else if (db > 6 && db > 1.3 * dr) kind = "nebula"; // strongly blue: dust reflecting starlight (a galaxy's glow is yellow-white overall)
  else if (c.conc > 0.2) kind = "galaxy";
  else if (db > 6 && db > 1.2 * dr) kind = "nebula";
  else kind = c.conc > 0.15 ? "galaxy" : "nebula";
  return { ...c, kind, starsInside: inside, color: [dr, dg, db] };
}
// True when the glow is centred on a star far brighter than the glow itself (glare, or a reflection nebula).
function starLit(c) {
  const all = (S.allDets || S.detections).filter(d => !d.extended).sort((p, q) => q.flux - p.flux).slice(0, 12);
  return all.some(d => inEllipse(c, d.x, d.y, 0.45) && d.peak + d.bg > 2.5 * Math.max(1, c.peakLum));
}
const NGP = radecToVec(192.85948 / 15, 27.12825); // north galactic pole

function needsClaude() {
  if (!S.solve && !(S.moonSurface && S.moon && S.moon.r > Math.min(S.W, S.H) * 0.12)) return true;
  return S.objects.some(o => o.unidentified) || (S.moon && S.moon.r >= 40 && !S.moonSurface);
}

let aiBusy = false;
async function identifyWithClaude() {
  if (aiBusy) return;
  const box = $("#aiBox");
  const sample = window.claude ? await window.claude.use("sample").catch(() => null) : null;
  const lim = sample ? await sample.limits().catch(() => null) : null;
  if (!lim || !lim.images) { S.aiState = "unavailable"; renderAi(); return; }
  aiBusy = true; S.aiState = "busy"; renderAi();
  const run = S.runId;
  try {
    const images = [await imageBlob(S.enhanced, 1280, lim.images)];
    // A sharper, zoomed crop of the biggest glow helps Claude recognise the galaxy or nebula.
    const glow = S.objects.filter(o => o.ell && (o.unidentified || o.ai || o.dso) && !o.milky).sort((a, b) => b.ell.a - a.ell.a)[0];
    let crop = null;
    if (glow && (lim.images.maxCount || 1) >= 2) {
      const half = Math.min(Math.max(S.W, S.H) / 2, glow.ell.a * 1.6), c = document.createElement("canvas");
      c.width = c.height = Math.min(1024, Math.round(half * 2));
      c.getContext("2d").drawImage(S.enhanced, glow.x - half, glow.y - half, half * 2, half * 2, 0, 0, c.width, c.height);
      images.push(await imageBlob(c, 1024, lim.images));
      crop = { x: glow.x / S.W, y: glow.y / S.H, half: half / S.W };
    }
    const hard = !S.solve || S.objects.some(o => o.unidentified);
    const res = await sample.json(claudePrompt(crop), { images, modelTier: hard ? "complex" : "default" });
    if (run !== S.runId) return; // a newer photo replaced this one
    applyAi(res);
    renderResult(); draw();
    if (S.entry) {
      // Keep Claude's answer with the saved photo so reopening it doesn't ask again.
      const fields = { ai: { objects: S.ai, scene: S.aiScene, corrections: S.aiCorrections } };
      if (S.entry.nameAuto) fields.name = autoName();
      Object.assign(S.entry, fields);
      Library.init().then(lib => lib && lib.update(S.entry.id, fields)).catch(() => {});
      renderSaved();
    }
  } catch (e) {
    if (run !== S.runId) return;
    S.aiState = { not_granted: "declined", rate_limited: "limit", images_unavailable: "unavailable" }[e?.code] || "error";
    renderAi();
  } finally { aiBusy = false; }
}

function applyAi(res) {
  S.ai = Array.isArray(res?.objects) ? res.objects.filter(o => o && typeof o.name === "string" && Number.isFinite(+o.x) && Number.isFinite(+o.y)).slice(0, 25) : [];
  S.aiScene = typeof res?.scene === "string" ? res.scene : "";
  // Labels Claude says are clearly wrong are removed (the Moon claim also clears the surface reading).
  S.aiCorrections = (Array.isArray(res?.corrections) ? res.corrections : []).filter(c => c && typeof c.name === "string");
  for (const c of S.aiCorrections) {
    if (/^moon$/i.test(c.name.trim()) && S.moon) { S.moon = null; S.moonSurface = null; S.solve = S.solve && S.solve.anchoredOnMoon ? null : S.solve; }
  }
  if (!S.solve && seedSolveFromAi()) checkMoonAgainstSky();
  buildObjects();
  S.aiAdded = S.objects.filter(o => o.ai).length;
  S.aiState = "done";
}

// When the star pattern couldn't be matched alone, Claude's named stars and planets pin down where the
// camera pointed; the catalog then labels everything else. Every pair of named objects is tried, so a
// wrong guess is outvoted, and the result must be confirmed by stars Claude didn't name.
function seedSolveFromAi() {
  if (S.solve || !S.ai || !S.ai.length) return false;
  const { W, H } = S, diag = Math.hypot(W, H), idx = catalogIndex(), ss = solarSystem(S.date);
  const pts = S.detections.filter(d => !d.extended);
  const seeds = [];
  for (const a of S.ai) {
    if (!(+a.confidence >= 0.5)) continue;
    const name = String(a.name).replace(/^Possibly /i, "").trim().toLowerCase();
    let v = null;
    if (a.kind === "star") { const st = idx.stars.find(st => st.name.toLowerCase() === name || (a.catalog && st.bayer === a.catalog)); if (st) v = st.v; }
    else if (a.kind === "planet" || a.kind === "moon") { const b = ss.find(b => b.name.toLowerCase() === (a.kind === "moon" ? "moon" : name)); if (b) v = b.vec; }
    if (!v) continue;
    let x = Math.max(0, Math.min(1, +a.x)) * W, y = Math.max(0, Math.min(1, +a.y)) * H;
    if (a.kind === "moon") { if (!S.moon) continue; x = S.moon.x; y = S.moon.y; }
    else { const d = pts.filter(q => Math.hypot(q.x - x, q.y - y) < diag * 0.04).sort((p, q) => q.flux - p.flux)[0]; if (!d) continue; x = d.x; y = d.y; }
    if (!seeds.some(sd => sd.v === v)) seeds.push({ x, y, v });
  }
  if (seeds.length < 2) return false;
  const tightR = Math.max(6, diag * 0.01);
  const targets = idx.stars.filter(st => st.mag <= 4.5).concat(ss.filter(b => b.kind === "planet" && b.mag < 2).map(b => ({ name: b.name, v: b.vec, mag: b.mag, isPlanet: true })));
  const evalCam = cam => {
    const fx = cam.fov()[0]; if (!(fx > 0.5 && fx < 130)) return null;
    const used = new Set(), matches = []; let se = 0;
    for (const t of targets) {
      const p = cam.project(t.v); if (!p || p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) continue;
      let bi = -1, bd = tightR;
      for (let q = 0; q < pts.length; q++) { if (used.has(q)) continue; const d = Math.hypot(pts[q].x - p[0], pts[q].y - p[1]); if (d < bd) { bd = d; bi = q; } }
      if (bi >= 0) { used.add(bi); matches.push({ star: t, det: pts[bi], d: bd }); se += bd * bd; }
    }
    return { cam, matches, rms: matches.length ? Math.sqrt(se / matches.length) : 99 };
  };
  let best = null;
  for (let i = 0; i < seeds.length; i++) for (let j = i + 1; j < seeds.length; j++) {
    const pair = [seeds[i], seeds[j]];
    if (Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y) < diag * 0.05) continue;
    let cam = fitCamera(pair, norm(pair[0].v.map((c, k) => c + pair[1].v[k])), W, H, 0, 4); if (!cam) continue;
    let r = evalCam(cam); if (!r) continue;
    for (let k = 0; k < 3 && r.matches.length >= 2; k++) {
      const c2 = fitCamera(r.matches.map(m => ({ x: m.det.x, y: m.det.y, v: m.star.v })), r.cam.B.c, W, H, 0, 3);
      const r2 = c2 && evalCam(c2); if (!r2 || r2.matches.length < r.matches.length) break; r = r2;
    }
    if (!best || r.matches.length > best.matches.length || (r.matches.length === best.matches.length && r.rms < best.rms)) best = r;
  }
  if (!best) return false;
  const seedHits = seeds.filter(sd => best.matches.some(m => m.star.v === sd.v && Math.hypot(m.det.x - sd.x, m.det.y - sd.y) < 1)).length;
  const confirmations = best.matches.length - seedHits;
  if (!(confirmations >= 2 || seedHits >= 3) || best.rms > tightR * 0.6) return false;
  S.solve = { camera: best.cam, matches: best.matches, rms: best.rms, seededByClaude: true };
  return true;
}

function imageBlob(canvas, maxSide, imgLim) {
  const k = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
  const c = document.createElement("canvas"); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
  c.getContext("2d").drawImage(canvas, 0, 0, c.width, c.height);
  const type = imgLim.mediaTypes?.includes("image/jpeg") ? "image/jpeg" : imgLim.mediaTypes?.[0] || "image/png";
  const tryQ = q => new Promise(res => c.toBlob(b => res(b), type, q));
  return (async () => { for (const q of [0.88, 0.75, 0.6, 0.45]) { const b = await tryQ(q); if (b && (!imgLim.maxInputBytes || b.size <= imgLim.maxInputBytes)) return b; } throw { code: "image_too_large" }; })();
}

function claudePrompt(crop) {
  const { W, H } = S, fx = x => (x / W).toFixed(3), fy = y => (y / H).toFixed(3);
  const lines = [];
  lines.push(`You are helping an astronomy app label a night-sky photo. The attached image is the user's photo after enhancement. Positions are fractions of the image width (x) and height (y), measured from the top-left corner.`);
  lines.push(`Photo taken: ${S.date.toISOString()}.`);
  if (crop) lines.push(`A second image is a zoomed crop of the largest glow, centred at (${crop.x.toFixed(3)}, ${crop.y.toFixed(3)}) in the full photo. Give all positions in full-photo coordinates.`);
  lines.push(`Accuracy matters more than anything: a wrong name is worse than no name. Only name an object when its appearance clearly matches; otherwise give a lower confidence. For galaxies, weigh the shape (face-on, tilted or edge-on), dust lanes, bulge, arms and any companions.`);
  if (S.solve) {
    const cam = S.solve.camera, [ra, dec] = vecToRadec(cam.unproject(W / 2, H / 2)), [fw, fh] = cam.fov();
    lines.push(`The app matched the star pattern: field centre RA ${fmtRA(ra)}, Dec ${fmtDec(dec)}, field of view ${fw.toFixed(1)}° × ${fh.toFixed(1)}°.`);
  } else lines.push(`The app could NOT match the star pattern, so it does not know where in the sky this is. It may be a zoomed-in telescope photo of a single object.`);
  const named = S.objects.filter(o => !o.unidentified && !o.ai && o.kind !== "unknown" && o.kind !== "trail");
  if (named.length) lines.push(`Already labelled (do not repeat these): ` + named.slice(0, 40).map(o => `${o.name} (${o.kind}) at (${fx(o.x)}, ${fy(o.y)})`).join("; ") + ".");
  const un = S.objects.filter(o => o.unidentified || o.milky);
  if (un.length) lines.push(`Unnamed glowing patches the app found: ` + un.map((o, i) => `#${i + 1} at (${fx(o.x)}, ${fy(o.y)}), about ${(2 * o.ell.a / W).toFixed(2)} of the image width across, looks like a ${o.ext.kind === "milkyway" ? "band of the Milky Way" : o.ext.kind}`).join("; ") + ". Name these if you recognise them.");
  if (!S.solve) lines.push(`Important: also include up to 10 of the brightest stars and planets you can confidently name (for example "Vega", "Jupiter"), with x and y on the centre of each point of light. The app uses them to work out exactly where in the sky the photo points, then labels everything else itself, so accurate positions matter more than quantity. Use each star's common name.`);
  lines.push(`Task: list every astronomically important thing you can actually see in the image that is not already labelled: galaxies, nebulae, star clusters, planets, the Moon and its major features, comets, the Milky Way, and bright named stars. If the photo is a famous telescope target (for example a spiral galaxy filling the frame), name it and any companions. Only include objects visible in the image; never add something just because it should be in that part of the sky.`);
  lines.push(`Reply with only JSON in this shape:
{"scene":"one short sentence describing the photo","corrections":[{"name":"Moon","issue":"This is the Pleiades star cluster, not the Moon."}],"objects":[{"name":"Whirlpool Galaxy","catalog":"M51","kind":"galaxy","x":0.52,"y":0.47,"radius":0.18,"confidence":0.9,"type":"Interacting spiral galaxy","distance":"about 27 million light years","constellation":"Canes Venatici","about":"Two or three plain sentences for a curious beginner.","myth":[{"culture":"Astronomy history","text":"..."}]}]}
kind is one of: star, planet, moon, lunar_feature, galaxy, nebula, cluster, comet, milky_way, other. radius is a fraction of the image width. confidence is from 0 to 1 and honest. myth holds genuine myths, cultural stories or naming history tied to the object or its constellation, or [] if there are none. Use at most 20 objects. Keep facts accurate; leave a text field empty rather than guess. In corrections, list any already-labelled object whose label is clearly wrong for what the image shows (use its exact label), or [] if they all look right.`);
  return lines.join("\n\n");
}

function renderAi() {
  const box = $("#aiBox"); if (!box) return;
  const st = S.aiState;
  if (!st || st === "unavailable") {
    box.hidden = !(window.claude && !st);
    box.innerHTML = window.claude && !st ? `<p>Want a second look? Claude can check the photo for galaxies, nebulae and other objects by their appearance.</p><button class="btn small" id="aiGo">Identify with Claude</button>` : "";
  } else {
    box.hidden = false;
    box.innerHTML = {
      busy: `<p class="ai-busy"><span class="spin" aria-hidden="true"></span>Claude is looking at your photo for galaxies, nebulae and other objects…</p>`,
      done: (S.aiCorrections?.length ? `<p>Claude corrected ${S.aiCorrections.length} label${S.aiCorrections.length === 1 ? "" : "s"}: ${S.aiCorrections.map(c => esc(c.issue || c.name)).join(" ")}</p>` : "") + (S.aiAdded ? `<p>Claude recognised ${S.aiAdded} more object${S.aiAdded === 1 ? "" : "s"} by appearance${S.aiScene ? `: ${esc(S.aiScene)}` : "."} These are marked “seen by Claude” on their pages.</p>` : `<p>Claude didn't find anything else to label${S.aiScene ? `. It describes the photo as: ${esc(S.aiScene)}` : "."}</p>`),
      declined: `<p>Identifying with Claude is turned off for this page, so only Nightglass's own analysis is shown.</p>`,
      limit: `<p>Claude can't take more requests right now because of a usage limit. Try again later.</p><button class="btn small" id="aiGo">Try again</button>`,
      error: `<p>Claude couldn't check this photo.</p><button class="btn small" id="aiGo">Try again</button>`,
    }[st] || "";
  }
  const go = $("#aiGo"); if (go) go.onclick = () => { S.aiState = null; identifyWithClaude(); };
}

// ---------------- Library ----------------
function autoName() {
  if (S.moon && S.moon.r > Math.min(S.W, S.H) * 0.12) return "The Moon";
  const pick = S.objects.filter(o => !o.unidentified && (o.ai || o.dso || o.milky || o.kind === "moon" || (o.kind === "planet" && o.detected)))
    .sort((a, b) => labelPriority(a) - labelPriority(b))[0];
  const wideView = S.solve && S.solve.camera.fov()[0] > 20; // wide shots are named after their constellations...
  const bodies = S.objects.filter(o => (o.kind === "moon" || (o.kind === "planet" && o.detected && o.mag < 1))).sort((a, b) => a.mag - b.mag).slice(0, 2);
  if (wideView && bodies.length) return bodies.map(o => o.name).join(" & "); // ...unless the Moon or a bright planet is in them
  if (pick && !wideView && (pick.kind !== "planet" || !S.solve)) return pick.name.replace(/^Possibly /, "");
  if (S.solve) {
    const n = {}; for (const m of S.solve.matches) if (m.star.con) n[m.star.con] = (n[m.star.con] || 0) + 1;
    const top = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => conName(c));
    if (top.length) return top.join(" & ");
  }
  return pick ? pick.name : "Night sky";
}
function summaryText(objs) {
  const counts = {};
  for (const o of objs) if (o.kind !== "unknown" && o.kind !== "trail" && !o.unidentified) counts[o.kind] = (counts[o.kind] || 0) + 1;
  const noun = { star: ["star", "stars"], planet: ["planet", "planets"], moon: ["Moon", "Moon"], feature: ["lunar feature", "lunar features"], galaxy: ["galaxy", "galaxies"],
    nebula: ["nebula", "nebulae"], cluster: ["star cluster", "star clusters"], comet: ["comet", "comets"] };
  return KIND_ORDER.filter(k => counts[k] && noun[k]).slice(0, 3).map(k => k === "moon" ? "Moon" : `${counts[k]} ${noun[k][counts[k] === 1 ? 0 : 1]}`).join(" · ") || "Enhanced photo";
}
const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

async function saveToLibrary() {
  const run = S.runId;
  S.saveState = "saving"; renderSaved();
  try {
    const lib = await Library.init();
    if (run !== S.runId) return;
    if (!lib) { S.saveState = "unavailable"; renderSaved(); return; }
    const photo = await canvasBlob(S.original, 2000, "image/jpeg", 0.92).blob;
    const thumb = await blobToDataURL(await canvasBlob(S.enhanced, 360, "image/jpeg", 0.72).blob);
    const entry = { name: autoName(), nameAuto: true, takenAt: S.date.toISOString(), savedAt: new Date().toISOString(), thumb,
      summary: summaryText(S.objects), ai: S.ai ? { objects: S.ai, scene: S.aiScene, corrections: S.aiCorrections } : null };
    const id = await lib.add(entry, photo);
    if (run !== S.runId) return;
    S.entry = { ...entry, id }; S.saveState = "saved";
    // Claude may have answered while the photo was uploading.
    if (S.ai && !entry.ai) { const f = { ai: { objects: S.ai, scene: S.aiScene, corrections: S.aiCorrections }, name: autoName() }; Object.assign(S.entry, f); lib.update(id, f).catch(() => {}); }
  } catch (e) {
    if (run !== S.runId) return;
    S.saveState = e && e.code === "quota_exceeded" ? "full" : "error";
    S.saveError = (e && (e.code || e.message)) || String(e);
  }
  renderSaved();
}

function renderSaved() {
  const el = $("#savedNote"); if (!el) return;
  const st = S.isSample ? null : S.saveState;
  el.hidden = !st;
  el.innerHTML = {
    saving: `<span class="spin" aria-hidden="true"></span>Saving to your library…`,
    saved: `Saved to your library as <b>${esc(S.entry ? S.entry.name : "")}</b>. <button class="linkbtn" data-go-library>Open library</button>`,
    unavailable: `This browser isn't letting Nightglass save photos, so this one isn't in your library. <small class="err-detail">${esc(Library.error())}</small>`,
    full: `Your library is full, so this photo wasn't saved. Delete some older photos and try again.`,
    error: `This photo couldn't be saved to your library. <button class="linkbtn" id="retrySave">Try again</button> <small class="err-detail">${esc(S.saveError || "")}</small>`,
  }[st] || "";
  const rs = $("#retrySave"); if (rs) rs.onclick = () => saveToLibrary();
}

let libEntries = [];
async function openLibrary() {
  show("library");
  const grid = $("#libGrid"), note = $("#libWhere");
  grid.innerHTML = `<p class="lib-empty"><span class="spin" aria-hidden="true"></span>Loading your photos…</p>`;
  const lib = await Library.init().catch(() => null);
  if (!lib) { grid.innerHTML = `<div class="lib-empty"><p>Nightglass couldn't open your library. Private browsing can cause this.</p><button class="btn small" id="libRetry">Try again</button><small class="err-detail">${esc(Library.error())}</small></div>`; note.textContent = ""; $("#libRetry").onclick = openLibrary; return; }
  note.textContent = lib.where === "account" ? "Saved to your Claude account, so it's the same on all your devices." : "Saved on this device.";
  try { libEntries = await lib.list(); }
  catch (e) { grid.innerHTML = `<div class="lib-empty"><p>Your library couldn't be loaded. Check your connection and try again.</p><button class="btn small" id="libRetry">Try again</button><small class="err-detail">${esc((e && (e.code || e.message)) || "")}</small></div>`; $("#libRetry").onclick = openLibrary; return; }
  renderLibrary();
}

function renderLibrary() {
  const grid = $("#libGrid");
  $("#libCount").textContent = libEntries.length ? `${libEntries.length} photo${libEntries.length === 1 ? "" : "s"}` : "";
  if (!libEntries.length) {
    grid.innerHTML = `<div class="lib-empty"><p>Photos you analyse are saved here automatically, with all their labels, so you can look back at them.</p><label class="btn primary" for="cam">Take a photo</label></div>`;
    return;
  }
  const fmt = iso => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) + ", " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
  grid.innerHTML = libEntries.map(e => `
    <article class="lib-card" data-id="${esc(e.id)}">
      <button class="lib-open" data-act="open" aria-label="Open ${esc(e.name)}">
        <img src="${typeof e.thumb === "string" && e.thumb.startsWith("data:image/") ? e.thumb : ""}" alt="">
      </button>
      <div class="lib-meta">
        <div class="lib-name">${esc(e.name)}</div>
        <div class="lib-sub">${esc(fmt(e.takenAt))}</div>
        <div class="lib-sub">${esc(e.summary || "")}</div>
      </div>
      <div class="lib-actions">
        <button class="linkbtn" data-act="rename">Rename</button>
        <button class="linkbtn danger" data-act="delete">Delete</button>
      </div>
      <form class="lib-rename" hidden>
        <label class="eyebrow" for="rn-${esc(e.id)}">New name</label>
        <input id="rn-${esc(e.id)}" maxlength="60" value="${esc(e.name)}">
        <div class="lib-row"><button class="btn small primary" type="submit">Save</button><button class="btn small" type="button" data-act="cancel">Cancel</button></div>
      </form>
      <div class="lib-confirm" hidden>
        <p>Delete “${esc(e.name)}”? This removes the photo and its labels and can't be undone.</p>
        <div class="lib-row"><button class="btn small danger-btn" data-act="confirm-delete">Delete</button><button class="btn small" data-act="cancel">Cancel</button></div>
      </div>
    </article>`).join("");
}

async function libAction(card, act) {
  const entry = libEntries.find(e => e.id === card.dataset.id); if (!entry) return;
  const form = card.querySelector(".lib-rename"), conf = card.querySelector(".lib-confirm"), acts = card.querySelector(".lib-actions");
  const reset = () => { form.hidden = true; conf.hidden = true; acts.hidden = false; };
  if (act === "open") {
    try {
      const lib = await Library.init(), blob = await lib.photo(entry);
      run(blob, new Date(entry.takenAt), false, entry);
    } catch { toastError("This photo couldn't be opened. It may have been deleted on another device."); }
  } else if (act === "rename") { acts.hidden = true; form.hidden = false; const i = form.querySelector("input"); i.focus(); i.select(); }
  else if (act === "delete") { acts.hidden = true; conf.hidden = false; }
  else if (act === "cancel") reset();
  else if (act === "confirm-delete") {
    try {
      const lib = await Library.init(); await lib.remove(entry);
      libEntries = libEntries.filter(e => e !== entry);
      if (S.entry && S.entry.id === entry.id) S.entry = null;
      renderLibrary(); toastInfo("Deleted");
    } catch { toastError("That photo couldn't be deleted. Check your connection and try again."); reset(); }
  }
}
async function libRename(card, name) {
  const entry = libEntries.find(e => e.id === card.dataset.id); if (!entry) return;
  name = name.trim().slice(0, 60);
  if (!name || name === entry.name) { renderLibrary(); return; }
  try {
    const lib = await Library.init(); await lib.update(entry.id, { name, nameAuto: false });
    entry.name = name; entry.nameAuto = false;
    if (S.entry && S.entry.id === entry.id) Object.assign(S.entry, { name, nameAuto: false });
    renderLibrary(); toastInfo("Renamed");
  } catch { toastError("That name couldn't be saved. Check your connection and try again."); }
}
function toastInfo(msg) {
  const n = document.createElement("div"); n.textContent = msg; n.setAttribute("role", "status");
  n.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 20px);z-index:20;padding:10px 16px;border-radius:999px;background:#1a2340;border:1px solid #2b3a63;color:#e7eaf4;font-size:14px";
  document.body.appendChild(n); setTimeout(() => n.remove(), 1800);
}

function toastError(msg) {
  const n = document.createElement("div");
  n.textContent = msg;
  n.style.cssText = "position:fixed;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 20px);z-index:20;padding:14px 16px;border-radius:12px;background:#2a1420;border:1px solid #5a2b3d;color:#ffd7e3;font-size:14px;max-width:520px;margin:0 auto";
  document.body.appendChild(n); setTimeout(() => n.remove(), 5000);
}

// ---------------- Objects ----------------
function buildObjects() {
  const objs = [];
  const { W, H } = S;
  const diag = Math.hypot(W, H);
  const inFrame = (p, m = 0) => p && p[0] >= -m && p[1] >= -m && p[0] <= W + m && p[1] <= H + m;
  S.lines = []; S.conLabels = [];
  if (S.solve) {
    const cam = S.solve.camera, idx = catalogIndex();
    const usedDet = new Set();
    // Every matched star counts toward the identification, but only the notable ones are ringed:
    // stars with proper names, plus the brightest others (up to 60 in all).
    const shown = S.solve.matches.filter(m => !m.star.isPlanet && !m.star.gaia).sort((a, b) => (b.star.named - a.star.named) || a.star.mag - b.star.mag);
    let nShown = 0;
    for (const m of shown) {
      usedDet.add(m.det);
      const s = m.star;
      if (!s.named && (s.mag > 4.5 || nShown >= 60)) continue;
      nShown++;
      objs.push({ id: "s:" + s.name, kind: "star", name: s.name, x: m.det.x, y: m.det.y, mag: s.mag, star: s, detected: true });
    }
    for (const m of S.solve.matches) usedDet.add(m.det); // planets that helped are labelled below from their own position
    // Bright catalog stars that are in frame but weren't matched still get a ring if a detection is near.
    const pts = S.detections.filter(d => !d.extended && !usedDet.has(d));
    for (const s of idx.stars) {
      if (s.mag > 3.5) break; // the catalog is sorted brightest first
      if (objs.some(o => o.star === s)) continue;
      const p = cam.project(s.v); if (!inFrame(p)) continue;
      const near = pts.find(d => Math.hypot(d.x - p[0], d.y - p[1]) < Math.max(6, Math.hypot(W, H) * 0.008));
      if (near) objs.push({ id: "s:" + s.name, kind: "star", name: s.name, x: near.x, y: near.y, mag: s.mag, star: s, detected: true });
    }
    // Solar system.
    const pxPerDeg = cam.scale * D2R;
    for (const b of solarSystem(S.date)) {
      if (b.kind === "moon" && S.moon) continue;
      const p = cam.project(b.vec); if (!inFrame(p, 4)) continue;
      const searchR = Math.max(10, Math.hypot(W, H) * 0.015);
      const cand = S.detections.filter(d => Math.hypot(d.x - p[0], d.y - p[1]) < searchR * (b.kind === "moon" ? 3 : 1)).sort((a, c) => c.flux - a.flux)[0];
      // The Moon, when really there, is found by its disc; a star near its predicted spot isn't it.
      const det = b.kind !== "moon" && cand && !objs.some(o => o.x === cand.x && o.y === cand.y) ? cand : null;
      objs.push({ id: "p:" + b.name, kind: b.kind, name: b.name, x: det ? det.x : p[0], y: det ? det.y : p[1], mag: b.mag, body: b, detected: !!det,
        rImg: b.kind === "moon" ? 0.26 * pxPerDeg : 0 });
    }
    // Deep sky. In a wide view only objects bright enough to show are ringed; zoomed in, fainter ones
    // too. Anything sitting on a glow Nightglass actually sees is always included.
    const fovW = cam.fov()[0], magLimit = fovW > 40 ? 6.5 : fovW > 15 ? 8.5 : fovW > 4 ? 11 : 13;
    const cosFov = Math.cos(Math.min(85, Math.hypot(...cam.fov()) / 2 + 2) * D2R);
    for (const d of DSOS) {
      const v = radecToVec(d[3], d[4]); if (dot(v, cam.B.c) < cosFov) continue;
      const p = cam.project(v); if (!inFrame(p)) continue;
      const near = (S.extended || []).some(c => c.kind !== "milkyway" && (inEllipse(c, p[0], p[1], 1.2) || Math.hypot(c.x - p[0], c.y - p[1]) < diag * 0.02));
      const curated = !!DSO_LORE[d[0]];
      if (!near && (d[5] > magLimit || (!curated && fovW > 15 && d[5] > magLimit - 2))) continue;
      if (!near && d[6] * pxPerDeg / 60 < 3 && d[5] > 9) continue; // too small and faint to matter at this scale
      const ell = catalogEllipse(cam, d);
      objs.push({ id: "d:" + d[0], kind: d[2], name: d[1], x: p[0], y: p[1], mag: d[5] < 99 ? d[5] : null, dso: d, detected: d[5] < 5 || near,
        rImg: (d[6] / 60 / 2) * pxPerDeg, ell: ell && ell.a > 8 ? ell : null });
    }
    // Constellation lines.
    for (const [con, segs] of CONSTELLATION_LINES) {
      const pts2 = [];
      for (const [a, b] of segs) {
        const A = idx.byName[a], B = idx.byName[b]; if (!A || !B) continue;
        const pa = cam.project(A.v), pb = cam.project(B.v);
        if (!pa || !pb) continue;
        if (!inFrame(pa, W * 0.3) || !inFrame(pb, W * 0.3)) continue;
        if (!inFrame(pa) && !inFrame(pb)) continue;
        S.lines.push({ con, a: pa, b: pb });
        if (inFrame(pa)) pts2.push(pa); if (inFrame(pb)) pts2.push(pb);
      }
      if (pts2.length >= 3) {
        const cx = pts2.reduce((s, p) => s + p[0], 0) / pts2.length, cy = pts2.reduce((s, p) => s + p[1], 0) / pts2.length;
        S.conLabels.push({ con, x: cx, y: cy });
      }
    }
  } else if (!(S.moon && S.moon.r > Math.min(W, H) * 0.12)) {
    S.detections.filter(d => !d.extended && !(S.extended || []).some(c => inEllipse(c, d.x, d.y))).slice(0, (S.extended || []).length ? 6 : 15).forEach((d, i) => {
      objs.push({ id: "u:" + i, kind: "unknown", name: `Point ${i + 1}`, x: d.x, y: d.y, mag: null, det: d, rank: i + 1, detected: true });
    });
  }
  if (S.moon) {
    const mb = solarSystem(S.date).find(b => b.kind === "moon");
    objs.unshift({ id: "p:Moon", kind: "moon", name: "Moon", x: S.moon.x, y: S.moon.y, mag: mb.mag, body: mb, detected: true, rImg: S.moon.r, disc: S.moon });
    if (S.moonSurface) for (const f of S.moonSurface.features)
      objs.push({ id: "f:" + f.name, kind: "feature", name: f.name, x: f.x, y: f.y, mag: null, feature: f, detected: true, rImg: f.rImg, rank: f.type === "mare" ? 1 : 2 });
  }
  if (S.brightLight) objs.push({ id: "u:light", kind: "unknown", name: "Bright light", x: S.brightLight.x, y: S.brightLight.y, mag: null, rank: 0, detected: true, rImg: S.brightLight.r, light: true });
  // Soft glows found in the image itself.
  (S.extended || []).forEach((c, i) => {
    if (S.solve && c.kind !== "milkyway") {
      const hit = objs.filter(o => o.dso && (inEllipse(c, o.x, o.y, 1.3) || Math.hypot(o.x - c.x, o.y - c.y) < diag * 0.02)).map(o => [o, Math.hypot(o.x - c.x, o.y - c.y)])
        .filter(([o, d]) => d < Math.max(c.a * 0.8, diag * 0.02) + Math.min(o.rImg || 0, diag * 0.1) * 0.3).sort((p, q) => p[1] - q[1])[0];
      if (hit) { if (!hit[0].seen) Object.assign(hit[0], { ell: c, x: c.x, y: c.y, seen: true, detected: true }); return; } // later, smaller pieces belong to the same object
      // A glow inside a known cluster or nebula's footprint (the Pleiades' dust) is part of that object.
      const host = objs.find(o => o.dso && (o.kind === "cluster" || o.kind === "nebula" || o.kind === "galaxy") && Math.hypot(o.x - c.x, o.y - c.y) < (o.rImg || 0));
      if (host) { host.detected = true; host.seen = true; return; }
    }
    if (c.kind === "milkyway") objs.push({ id: "x:mw", kind: "galaxy", name: S.solve ? "Milky Way" : "Probably the Milky Way", x: c.x, y: c.y, ell: c, ext: c, milky: true, detected: true, mag: null, rank: 0 });
    else objs.push({ id: "x:" + i, kind: c.kind, name: "Unidentified " + KINDS[c.kind].label.toLowerCase(), x: c.x, y: c.y, ell: c, ext: c, unidentified: true, detected: true, mag: null, rank: 1 + i });
  });
  // Objects Claude recognised by appearance, snapped onto what Nightglass measured where possible.
  (S.ai || []).forEach((a, i) => {
    const kind = { lunar_feature: "feature", milky_way: "galaxy", other: "unknown" }[a.kind] || a.kind;
    if (!KINDS[kind] || !(+a.confidence >= 0.35)) return;
    if (kind === "feature" && S.moonSurface) return;
    const dso = DSO_LOOKUP(a.catalog || "") || DSO_LOOKUP(a.name);
    const same = objs.find(o => (dso && o.dso === dso) || o.name.toLowerCase() === a.name.toLowerCase());
    if (same) { same.aiConfirmed = +a.confidence; return; }
    if ((kind === "star" || kind === "planet") && S.solve) return; // the star match already places these precisely
    if (kind === "moon" && (S.moon || objs.some(o => o.kind === "moon"))) return;
    let x = Math.max(0, Math.min(1, +a.x)) * W, y = Math.max(0, Math.min(1, +a.y)) * H, ell = null;
    const r = Math.max(8, Math.min(0.6, +a.radius || 0.03) * W);
    let conf = +a.confidence;
    // Checks on Claude's galaxy, nebula and cluster names. With the sky matched, the named object must
    // really be where Claude points; without, its catalog shape must fit the glow that was measured.
    if (kind === "galaxy" || kind === "nebula" || kind === "cluster") {
      if (S.solve) {
        if (!dso) { if (conf < 0.8) return; }
        else {
          const q = S.solve.camera.project(radecToVec(dso[3], dso[4]));
          if (!q || Math.hypot(q[0] - x, q[1] - y) > Math.max(diag * 0.06, (dso[6] / 120) * S.solve.camera.scale * D2R * 1.5)) return;
          x = q[0]; y = q[1];
        }
      }
    }
    if (kind === "galaxy" || kind === "nebula" || kind === "cluster" || kind === "comet") {
      const u = objs.filter(o => o.unidentified || o.milky).map(o => [o, Math.hypot(o.x - x, o.y - y)])
        .filter(([o, d]) => d < Math.max(r, o.ell.a, diag * 0.08)).sort((p, q) => p[1] - q[1])[0];
      if (u && (!u[0].milky || a.kind === "milky_way")) {
        objs.splice(objs.indexOf(u[0]), 1); x = u[0].x; y = u[0].y; ell = u[0].ell;
        const e = dso && dso[8];
        if (!S.solve && e && e.maj && e.min && ell) {
          const catR = e.maj / e.min, measR = ell.a / Math.max(1, ell.b);
          if ((catR > 2.5 && measR < 1.5) || (catR < 1.4 && measR > 2.8)) conf = Math.min(conf, 0.5); // shape doesn't fit: only "possibly"
        }
      } else if (!S.solve && kind === "galaxy") conf = Math.min(conf, 0.55); // nothing measured where Claude points
    } else if (kind === "star" || kind === "planet") {
      const d = S.detections.filter(q => Math.hypot(q.x - x, q.y - y) < diag * 0.025).sort((p, q) => q.flux - p.flux)[0];
      if (d) { x = d.x; y = d.y; }
    }
    objs.push({ id: "a:" + i, kind, name: (conf < 0.6 ? "Possibly " : "") + a.name, x, y, ell, rImg: ell ? undefined : r, dso, ai: a, aiConf: conf,
      milky: a.kind === "milky_way", detected: true, mag: dso ? dso[5] : null, rank: 2 });
  });
  for (const c of S.aiCorrections || []) {
    const i = objs.findIndex(o => o.name.toLowerCase() === c.name.trim().toLowerCase() && !o.ai);
    if (i >= 0) objs.splice(i, 1);
  }
  (S.trails || []).forEach((t, i) => objs.push({ id: "t:" + i, kind: "trail", name: `Light trail ${i + 1}`, x: (t.x1 + t.x2) / 2, y: (t.y1 + t.y2) / 2, mag: null, trail: t, rank: i + 1, detected: true }));
  S.objects = objs;
}

// ---------------- Result screen ----------------
function renderResult() {
  const solved = !!S.solve, closeUp = S.moon && S.moon.r > Math.min(S.W, S.H) * 0.12;
  const named = S.objects.some(o => (o.ai || o.dso || o.milky) && !o.unidentified);
  $("#resultTitle").textContent = S.cameFromLibrary && S.entry ? S.entry.name : S.isSample ? "Sample · " + S.isSample : closeUp ? "The Moon, identified" : solved || named ? "Your sky, identified" : S.moon ? "The Moon, found" : "Your sky, enhanced";
  // Notice.
  let notice = "";
  if (S.isSample) notice = `<div class="notice"><h3>This is a simulated photo</h3><p>The sample is generated from the star catalog and a model of the Moon's surface, with added noise, haze and light pollution, so you can see how Nightglass works before taking your own picture.</p></div>`;
  if (S.moon && !S.moonSurface && S.moon.r >= 40) notice += `<div class="notice"><h3>The Moon's surface couldn't be read</h3><p>${S.moon.saturated ? "The Moon is overexposed, so its seas and craters are washed out." : "Its dark seas didn't match clearly enough to work out how it is turned."} Tap and hold on the Moon in your camera app to lower the exposure, then try again.</p></div>`;
  if (S.brightLight) notice += `<div class="notice"><h3>A bright light that isn't the Moon</h3><p>${S.solve ? "The stars show the Moon isn't in this part of the sky at the time set below, so the bright disc is probably a streetlight or another light." : "At the time set below the Moon is new and can't be seen, so the bright disc is probably a light. If the time is wrong, correct it below."}</p></div>`;
  const found = S.objects.filter(o => o.ell || o.ai).length;
  if (!solved && !closeUp && found) notice += `<div class="notice"><h3>Labelled from the image itself</h3><p>There weren't enough bright stars to work out where in the sky this is, so Nightglass labelled the glowing objects it could see${S.ai ? ", with help from Claude" : ""}. Stars and planets can only be named when the star pattern matches.</p></div>`;
  else if (!solved && !closeUp) notice += `<div class="notice"><h3>The star pattern couldn't be matched</h3><p>Nightglass found ${S.detections.filter(d => !d.extended).length} points of light but couldn't line them up with known stars. The photo has still been enhanced, and the brightest points are ringed in grey.</p><ul><li>Include at least five bright stars in the frame.</li><li>Use Night mode or a longer exposure, and hold the phone steady.</li><li>Avoid zoom; a wide view contains more recognisable patterns.</li></ul></div>`;
  $("#solveNotice").innerHTML = notice;
  // Readout.
  const cells = [];
  if (solved) {
    const cam = S.solve.camera, [ra, dec] = vecToRadec(cam.unproject(S.W / 2, S.H / 2)), [fx, fy] = cam.fov();
    const cons = [...new Set(S.solve.matches.filter(m => m.star.con).map(m => m.star.con))].map(conName);
    cells.push(["Field centre", `${fmtRA(ra).replace(/ \d+s$/, "")} · ${fmtDec(dec)}`]);
    cells.push(["Field of view", `${fx.toFixed(1)}° × ${fy.toFixed(1)}°`]);
    cells.push([S.solve.deep ? "Faint stars matched" : S.solve.seededByClaude ? "Matched with Claude" : S.solve.anchoredOnMoon ? "Matched to Moon +" : "Stars matched", `${S.solve.matches.length + (S.solve.planetsHit || 0)} (± ${S.solve.rms.toFixed(1)} px)`]);
    cells.push(["Constellations", cons.length ? cons.slice(0, 4).join(", ") + (cons.length > 4 ? ` +${cons.length - 4}` : "") : "—"]);
  } else if (S.moon) {
    const mb = solarSystem(S.date).find(b => b.kind === "moon");
    cells.push(["Moon phase", moonPhaseName(mb.illum, mb.elong, moonWaxing(S.date))]);
    cells.push(["Lit, in photo", `${Math.round(Math.min(1, S.moon.litFrac) * 100)}% (expected ${Math.round(mb.illum * 100)}%)`]);
    cells.push(["Disc size", `${Math.round(S.moon.r * 2)} px across`]);
    if (S.moonSurface) cells.push(["Features found", String(S.moonSurface.features.length)]);
  } else {
    cells.push(["Points of light", String(S.detections.filter(d => !d.extended).length)]);
    cells.push(["Image size", `${S.W} × ${S.H} px`]);
  }
  $("#readout").innerHTML = cells.map(([k, v]) => `<div><span class="eyebrow">${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
  // Time.
  const t = new Date(S.date.getTime() - S.date.getTimezoneOffset() * 60000);
  $("#obsTime").value = t.toISOString().slice(0, 16);
  $("#obsTime").disabled = !solved && !S.moon && !S.brightLight;
  renderLists();
  renderAi();
}

function renderLists() {
  const counts = {};
  for (const o of S.objects) counts[o.kind] = (counts[o.kind] || 0) + 1;
  $("#filters").innerHTML = KIND_ORDER.filter(k => counts[k]).map(k =>
    `<button class="chip" data-kind="${k}" aria-pressed="${!S.hidden.has(k)}" style="color:${KINDS[k].color}"><span class="ring"></span><span style="color:var(--text)">${KINDS[k].plural}</span><b>${counts[k]}</b></button>`).join("");
  const groups = KIND_ORDER.filter(k => counts[k]).map(k => {
    const list = S.objects.filter(o => o.kind === k).sort((a, b) => (a.mag ?? a.rank) - (b.mag ?? b.rank));
    return `<div class="group"><h3 class="eyebrow" style="color:${KINDS[k].color}"><span class="ring" style="width:10px;height:10px"></span>${KINDS[k].plural}</h3>` +
      list.map(o => `<button class="objrow" data-id="${esc(o.id)}" style="color:${KINDS[k].color}"><span class="ring${o.detected ? "" : " dashed"}"></span><span class="nm" style="color:var(--text)">${esc(o.name)}<small>${esc(rowSub(o))}</small></span><span class="mg">${o.mag != null ? "mag " + fmtMag(o.mag) : ""}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 5 7 7-7 7"/></svg></button>`).join("") + `</div>`;
  });
  $("#objlist").innerHTML = groups.join("");
}

function rowSub(o) {
  if (o.kind === "star") { const L = LORE[o.name]; return (L ? L.sub : SPECTRAL_DESC[o.star.sp] + " star") + " · " + conName(o.star.con); }
  if (o.kind === "planet") return (o.detected ? "" : "Predicted position · ") + `${o.body.distAU.toFixed(2)} AU away`;
  if (o.kind === "moon") return moonPhaseName(o.body.illum, o.body.elong, moonWaxing(S.date)) + ` · ${Math.round(o.body.illum * 100)}% lit`;
  if (o.kind === "feature") return (LUNAR_LORE[o.name]?.means || "") + (o.feature.diameter ? ` · ${o.feature.diameter.toLocaleString()} km` : "");
  if (o.kind === "trail") return trailGuess(o.trail).short;
  if (o.light) return "Probably a streetlight or other light";
  if (o.milky) return "Our own galaxy, seen from inside";
  if (o.unidentified) return `Soft glow · ${Math.round(2 * o.ell.a)} px across`;
  if (o.ai && !o.dso) return [o.ai.type, o.ai.constellation].filter(Boolean).join(" · ") + " · seen by Claude";
  if (o.kind === "unknown" || !o.dso) return "Not matched to the catalog";
  const L = DSO_LORE[o.dso[0]], e = o.dso[8];
  return [o.dso[1] !== o.dso[0] ? o.dso[0] : (e && e.ngc !== o.dso[0] ? e.ngc : ""), L ? L.sub : (e ? e.sub : KINDS[o.kind].label), conName(o.dso[7])].filter(Boolean).join(" · ");
}
function isWaxing() { return moonWaxing(S.date); }

function trailGuess(t) {
  let deg = null;
  if (S.solve) { const a = S.solve.camera.unproject(t.x1, t.y1), b = S.solve.camera.unproject(t.x2, t.y2); deg = Math.acos(Math.min(1, dot(a, b))) * R2D; }
  return { deg, short: deg != null ? `${deg.toFixed(1)}° long · satellite, aircraft or meteor` : "Satellite, aircraft or meteor" };
}

// ---------------- Viewer ----------------
const stage = $("#stage"), view = $("#view"), overlay = $("#overlay");
function fitView() {
  const w = stage.clientWidth;
  stage.style.height = Math.round(Math.max(240, Math.min(innerHeight * 0.72, w * S.H / S.W + 0))) + "px";
  const r = stage.getBoundingClientRect();
  const z = Math.min(r.width / S.W, r.height / S.H);
  S.view = { z, fitZ: z, tx: (r.width - S.W * z) / 2, ty: (r.height - S.H * z) / 2 };
}
let drawQueued = false;
function draw() {
  if (drawQueued) return; drawQueued = true;
  const go = () => { if (drawQueued) { drawQueued = false; drawNow(); } };
  requestAnimationFrame(go); setTimeout(go, 50); // timer fallback when frames are paused
}
function drawNow() {
  if (!S.enhanced) return;
  const r = stage.getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1);
  if (view.width !== Math.round(r.width * dpr) || view.height !== Math.round(r.height * dpr)) { view.width = Math.round(r.width * dpr); view.height = Math.round(r.height * dpr); }
  const ctx = view.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#03050a"; ctx.fillRect(0, 0, view.width, view.height);
  const { z, tx, ty } = S.view;
  ctx.setTransform(z * dpr, 0, 0, z * dpr, tx * dpr, ty * dpr);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(S.compare ? S.original : S.enhanced, 0, 0);
  $("#badge").textContent = S.compare ? "Original" : "Enhanced";
  $("#badge").classList.toggle("before", S.compare);
  renderOverlay(r.width, r.height);
}

function screenOf(o) { return [o.x * S.view.z + S.view.tx, o.y * S.view.z + S.view.ty]; }
function ringRadius(o) {
  const z = S.view.z, zr = Math.sqrt(z / S.view.fitZ);
  if (o.kind === "star") return Math.max(8, Math.min(20, 17 - 2.6 * o.mag)) * Math.min(1.6, zr);
  if (o.kind === "planet") return 15 * Math.min(1.6, zr);
  if (o.kind === "moon") return Math.max(22, o.rImg * z + Math.max(10, o.rImg * z * 0.06));
  if (o.kind === "feature") return Math.max(6, Math.min(70, o.rImg * z));
  if (o.kind === "unknown") return 11 * Math.min(1.6, zr);
  return Math.max(15, Math.min(260, o.rImg * z));
}
function labelPriority(o) {
  return ({ moon: 0, planet: 1, feature: 2, galaxy: 3, nebula: 3, cluster: 3, comet: 1, star: 4, trail: 4.5, unknown: 5 }[o.kind] ?? 5) * 10 + (o.mag ?? o.rank ?? 5) + (LORE[o.name] ? -3 : 0) + (o.ell && !o.unidentified ? -12 : 0);
}

function renderOverlay(sw, sh) {
  overlay.setAttribute("viewBox", `0 0 ${sw} ${sh}`);
  if (S.compare) { overlay.innerHTML = ""; return; }
  const ix0 = Math.max(0, S.view.tx), iy0 = Math.max(0, S.view.ty);
  const ix1 = Math.min(sw, S.view.tx + S.W * S.view.z), iy1 = Math.min(sh, S.view.ty + S.H * S.view.z);
  let out = `<defs><clipPath id="imgclip"><rect x="${ix0}" y="${iy0}" width="${Math.max(0, ix1 - ix0)}" height="${Math.max(0, iy1 - iy0)}"/></clipPath></defs><g clip-path="url(#imgclip)">`;
  const vis = S.objects.filter(o => !S.hidden.has(o.kind));
  const placed = [];
  // Constellation lines, trimmed so they don't run into the rings.
  if (S.showLines && S.lines.length) {
    out += `<g stroke="#9fb3ff" stroke-opacity=".38" stroke-width="1.1" stroke-linecap="round">`;
    for (const L of S.lines) {
      const a = [L.a[0] * S.view.z + S.view.tx, L.a[1] * S.view.z + S.view.ty], b = [L.b[0] * S.view.z + S.view.tx, L.b[1] * S.view.z + S.view.ty];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 30) continue;
      const g = Math.min(16, d * 0.25), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
      out += `<line x1="${(a[0] + ux * g).toFixed(1)}" y1="${(a[1] + uy * g).toFixed(1)}" x2="${(b[0] - ux * g).toFixed(1)}" y2="${(b[1] - uy * g).toFixed(1)}"/>`;
    }
    out += `</g>`;
    if (S.showLabels) for (const c of S.conLabels) {
      const x = c.x * S.view.z + S.view.tx, y = c.y * S.view.z + S.view.ty;
      if (x < ix0 + 50 || y < iy0 + 12 || x > ix1 - 50 || y > iy1 - 4) continue;
      out += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="11" letter-spacing="3" fill="#9fb3ff" fill-opacity=".7" style="text-transform:uppercase">${esc(conName(c.con).toUpperCase())}</text>`;
      placed.push([x - 60, y - 10, x + 60, y + 4]);
    }
  }
  // Rings.
  for (const o of vis) {
    const col = KINDS[o.kind].hex;
    if (o.kind === "trail") {
      const t = o.trail, a = [t.x1 * S.view.z + S.view.tx, t.y1 * S.view.z + S.view.ty], b = [t.x2 * S.view.z + S.view.tx, t.y2 * S.view.z + S.view.ty];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * R2D, hw = Math.max(8, t.width * S.view.z / 2 + 6);
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      out += `<rect x="${(mx - len / 2 - hw).toFixed(1)}" y="${(my - hw).toFixed(1)}" width="${(len + 2 * hw).toFixed(1)}" height="${(2 * hw).toFixed(1)}" rx="${hw.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="6 4" transform="rotate(${ang.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})"/>`;
      o._s = [mx, my, hw]; o._seg = [a, b, hw];
      continue;
    }
    if (o.ell) {
      const [x, y] = screenOf(o), z = S.view.z;
      const rx = Math.max(10, o.ell.a * z), ry = Math.max(8, o.ell.b * z), ang = (o.ell.ang * R2D).toFixed(1);
      if (x < -rx || y < -rx || x > sw + rx || y > sh + rx) continue;
      const dash = o.unidentified ? ' stroke-dasharray="3 5"' : o.milky ? ' stroke-dasharray="10 8"' : !o.detected ? ' stroke-dasharray="4 4"' : "";
      out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang})" fill="none" stroke="${col}"${dash} style="filter:drop-shadow(0 0 3px ${col}88)">` +
        `<ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" stroke-width="1.8"/>` +
        (o.milky ? "" : `<ellipse rx="${(rx + 5).toFixed(1)}" ry="${(ry + 5).toFixed(1)}" stroke-width=".8" stroke-opacity=".5"/>`) + `</g>`;
      o._s = [x, y, Math.max(rx, ry)];
      continue;
    }
    const [x, y] = screenOf(o); const r = ringRadius(o);
    if (x < -r || y < -r || x > sw + r || y > sh + r) continue;
    if (o.kind === "feature" && o.feature) {
      out += o.feature.type === "site"
        ? `<g stroke="${col}" stroke-width="1.6"><line x1="${x - 7}" y1="${y}" x2="${x + 7}" y2="${y}"/><line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}"/></g>`
        : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-dasharray="${o.feature.type === "mare" ? "1 4" : "none"}" stroke-linecap="round"/>`;
      o._s = [x, y, Math.max(r, 10)];
      continue;
    }
    const dash = !o.detected ? ` stroke-dasharray="4 4"` : o.kind === "unknown" || (o.aiConf && o.aiConf < 0.6) ? ` stroke-dasharray="2 3"` : "";
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.8"${dash} style="filter:drop-shadow(0 0 3px ${col}88)"/>`;
    if (o.kind === "galaxy" || o.kind === "nebula" || o.kind === "cluster") out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + 4).toFixed(1)}" fill="none" stroke="${col}" stroke-width=".8" stroke-opacity=".5"/>`;
    o._s = [x, y, r];
  }
  // Labels with greedy collision avoidance, most important first.
  if (S.showLabels) {
    const sorted = vis.filter(o => o._s).sort((a, b) => labelPriority(a) - labelPriority(b));
    const maxLabels = Math.round(14 + 10 * Math.log2(Math.max(1, S.view.z / S.view.fitZ)) + sw / 60);
    let n = 0;
    for (const o of sorted) {
      if (n >= maxLabels) break;
      const [x, y, r] = o._s; if (x < 0 || y < 0 || x > sw || y > sh) continue;
      const big = (o.kind !== "star" && o.kind !== "feature" && o.kind !== "trail") || o.mag < 1.6 || LORE[o.name];
      const fs = big ? 13 : 11.5, w = o.name.length * fs * 0.56 + 4, h = fs + 2;
      const cands = o.feature?.type === "mare" ? [[x, y + fs * 0.35, "middle"], [x, y - fs, "middle"], [x, y + fs * 1.4, "middle"]]
        : [[x + r + 6, y + fs * 0.35, "start"], [x - r - 6, y + fs * 0.35, "end"], [x, y - r - 6, "middle"], [x, y + r + fs + 2, "middle"],
           ...(r > 60 ? [[x, y - r + fs + 8, "middle"], [x, y + r - 10, "middle"]] : [])]; // big rings: inside the top or bottom edge
      for (const [lx, ly, anchor] of cands) {
        const x0 = anchor === "start" ? lx : anchor === "end" ? lx - w : lx - w / 2, box = [x0, ly - fs, x0 + w, ly + 3];
        if (box[0] < ix0 + 2 || box[2] > ix1 - 2 || box[1] < iy0 + 2 || box[3] > iy1 - 2) continue;
        if (placed.some(p => !(box[2] < p[0] || box[0] > p[2] || box[3] < p[1] || box[1] > p[3]))) continue;
        placed.push(box); n++;
        out += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="${fs}" font-weight="${big ? 600 : 500}"${o.feature?.type === "mare" ? ' font-style="italic"' : ""} fill="${KINDS[o.kind].hex}">${esc(o.name)}</text>`;
        break;
      }
    }
  }
  overlay.innerHTML = out + "</g>";
}

// Pan, pinch, wheel, tap.
(() => {
  const ptrs = new Map(); let gesture = null, tapStart = null, lastTap = 0;
  const zoomAt = (nz, cx, cy) => {
    const v = S.view; nz = Math.max(v.fitZ * 0.8, Math.min(v.fitZ * 14, nz));
    v.tx = cx - (cx - v.tx) * nz / v.z; v.ty = cy - (cy - v.ty) * nz / v.z; v.z = nz; draw();
  };
  const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener("pointerdown", e => {
    if (e.target.closest(".stage-tools")) return;
    stage.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, local(e));
    if (ptrs.size === 1) tapStart = { p: local(e), t: performance.now(), moved: false };
    else tapStart = null;
    gesture = null;
  });
  stage.addEventListener("pointermove", e => {
    if (!ptrs.has(e.pointerId)) return;
    const prev = ptrs.get(e.pointerId), cur = local(e);
    if (ptrs.size === 1) {
      S.view.tx += cur[0] - prev[0]; S.view.ty += cur[1] - prev[1]; draw();
      if (tapStart && Math.hypot(cur[0] - tapStart.p[0], cur[1] - tapStart.p[1]) > 8) tapStart.moved = true;
    } else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.entries()].map(([id, p]) => id === e.pointerId ? cur : p);
      const [pa, pb] = [...ptrs.values()];
      const d0 = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]), d1 = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const m0 = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2], m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      S.view.tx += m1[0] - m0[0]; S.view.ty += m1[1] - m0[1];
      if (d0 > 0) zoomAt(S.view.z * d1 / d0, m1[0], m1[1]);
    }
    ptrs.set(e.pointerId, cur);
  });
  const end = e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (tapStart && !tapStart.moved && performance.now() - tapStart.t < 400) {
      const [x, y] = tapStart.p, now = performance.now();
      const hit = hitTest(x, y);
      if (hit) openDetail(hit);
      else if (now - lastTap < 320) { zoomAt(S.view.z > S.view.fitZ * 1.5 ? S.view.fitZ : S.view.z * 2.5, x, y); if (S.view.z <= S.view.fitZ * 1.01) { fitView(); draw(); } }
      lastTap = now;
    }
    tapStart = null;
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("wheel", e => { e.preventDefault(); const [x, y] = local(e); zoomAt(S.view.z * Math.exp(-e.deltaY * 0.0015), x, y); }, { passive: false });
  addEventListener("resize", () => { if (!$("#result").hidden) { fitView(); draw(); } });
})();

function hitTest(x, y) {
  let best = null, bd = Infinity;
  for (const o of S.objects) {
    if (S.hidden.has(o.kind) || !o._s) continue;
    if (o._seg) {
      const [a, b, hw] = o._seg, d = distToSegment(x, y, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
      if (d < hw + 6 && d < bd) { best = o; bd = d; }
      continue;
    }
    const [sx, sy, r] = o._s, d = Math.hypot(sx - x, sy - y);
    const reach = Math.max(22, r + 6);
    const big = r > 40 && d < r; // inside a large ring, prefer smaller objects on top
    if (d < reach && (d < bd || big && !best)) { best = o; bd = big ? d + r : d; }
  }
  return best;
}

// ---------------- Detail ----------------
function openDetail(o) {
  const k = KINDS[o.kind], d = $("#detail");
  d.style.setProperty("--kind", k.hex);
  d.querySelector(".bar h2").textContent = "";
  let sub = "", facts = [], about = "", myth = [], extra = "";
  if (o.kind === "star") {
    const s = o.star, L = LORE[s.name];
    const temp = L?.temp || SPECTRAL_TEMP[s.sp];
    sub = (L ? L.sub : SPECTRAL_DESC[s.sp] + " star") + ` in ${conName(s.con)}`;
    facts = [["Designation", s.bayer], ["Constellation", conName(s.con)], ["Apparent magnitude", fmtMag(s.mag)], ["Distance", L?.dist || "—"],
      ["Colour class", SPECTRAL_DESC[s.sp]], ["Surface temperature", (L?.temp ? "" : "≈ ") + temp.toLocaleString() + " K"]];
    if (L?.radius) facts.push(["Radius", L.radius]);
    if (L?.lum) facts.push(["Luminosity", L.lum]);
    facts.push(["Right ascension", fmtRA(s.ra)], ["Declination", fmtDec(s.dec)]);
    about = L?.about || `${s.name} (${s.bayer}) is a ${SPECTRAL_DESC[s.sp].toLowerCase()} star in ${conName(s.con)}, shining at magnitude ${fmtMag(s.mag)}. Its colour points to a surface temperature of roughly ${temp.toLocaleString()} K.`;
    myth = L?.myth ? [...L.myth] : [];
    if (CON_MYTH[s.con] && !myth.length) myth.push([CON_MYTH[s.con][0] + " · " + conName(s.con), CON_MYTH[s.con][1]]);
    const pct = Math.max(0, Math.min(100, (Math.log(temp) - Math.log(2500)) / (Math.log(40000) - Math.log(2500)) * 100));
    const sunPct = ((Math.log(5800) - Math.log(2500)) / (Math.log(40000) - Math.log(2500)) * 100).toFixed(1);
    extra = `<div class="d-sec"><h3>Colour and temperature</h3><p>Hotter stars shine blue-white; cooler stars glow orange and red. ${esc(s.name)} sits here on the scale:</p><div class="tempbar"><b style="left:${sunPct}%"></b><i style="left:${pct}%"></i></div><div class="tempscale"><span>2,500 K</span><span class="sun" style="left:${sunPct}%">Sun 5,800 K</span><span>40,000 K</span></div></div>`;
  } else if (o.kind === "planet" || o.kind === "moon") {
    const b = o.body, L = PLANETS_LORE[o.name];
    const [ra, dec] = vecToRadec(b.vec);
    sub = L.sub;
    if (o.kind === "planet") {
      const lightMin = b.distAU * 8.317;
      facts = [["Distance now", `${b.distAU.toFixed(3)} AU`], ["Light travel time", lightMin < 60 ? `${lightMin.toFixed(1)} min` : `${(lightMin / 60).toFixed(2)} h`],
        ["Brightness now", "mag ≈ " + fmtMag(b.mag)], ["Sunlit side facing us", Math.round(b.illum * 100) + "%"],
        ["Diameter", L.diameter], ["Length of day", L.day], ["Orbit around Sun", L.year], ["Moons", L.moons], ["Temperature", L.temp],
        ["Right ascension", fmtRA(ra)], ["Declination", fmtDec(dec)]];
    } else {
      const waxing = moonWaxing(S.date), angDiam = 2 * Math.asin(MOON_RADIUS_KM / b.distKm) * R2D * 60;
      facts = [["Phase", moonPhaseName(b.illum, b.elong, waxing)], ["Illuminated", Math.round(b.illum * 100) + "%"]];
      if (o.disc) facts.push(["Lit, as measured", Math.round(Math.min(1, o.disc.litFrac) * 100) + "%"]);
      facts.push(["Distance now", Math.round(b.distKm).toLocaleString() + " km"], ["Apparent size", angDiam.toFixed(1) + "′ across"],
        ["Light travel time", (b.distKm / 299792).toFixed(2) + " s"], ["Diameter", L.diameter], ["Orbit", L.year], ["Temperature", L.temp], ["Right ascension", fmtRA(ra)], ["Declination", fmtDec(dec)]);
      const daysToFull = (() => { for (let h = 0; h < 30 * 24; h += 3) { const m = moonPosition(julianDate(S.date) + h / 24); if ((1 - Math.cos(m.elong * D2R)) / 2 > 0.995) return h / 24; } return null; })();
      const feats = S.objects.filter(x => x.kind === "feature");
      extra = `<div class="d-sec"><h3>Phase</h3><div class="phase-row"><canvas id="phaseCanvas" width="160" height="160" aria-label="Diagram of the Moon's phase"></canvas><p>${waxing ? "Waxing: the lit part grows each night." : "Waning: the lit part shrinks each night."} ${daysToFull != null && waxing ? `Full Moon in about ${Math.round(daysToFull)} day${Math.round(daysToFull) === 1 ? "" : "s"}.` : ""} The line between day and night on the Moon is the terminator; craters near it cast long shadows and look sharpest there.${o.disc && Math.abs(o.disc.litFrac - b.illum) > 0.3 && o.disc.r >= 6 ? ` <strong>The shape in your photo looks about ${Math.round(Math.min(1, o.disc.litFrac) * 100)}% lit, which doesn't match. Check the photo time below the image.</strong>` : ""}</p></div></div>` +
        (feats.length ? `<div class="d-sec"><h3>Found on its surface</h3><div class="featlist">${feats.map(f => `<button class="chip" data-open="${esc(f.id)}" style="color:var(--c-feature)"><span class="ring" style="width:10px;height:10px"></span><span style="color:var(--text)">${esc(f.name)}</span></button>`).join("")}</div></div>` : "");
    }
    about = L.about + (o.detected ? "" : " The dashed ring marks where it should be at the time you set. Nothing bright was detected there, so it may be hidden by cloud, trees, or the edge of the photo.");
    myth = L.myth;
  } else if (o.kind === "feature") {
    const f = o.feature, Lf = LUNAR_LORE[f.name] || {};
    const typeName = { mare: "Mare (lava plain)", crater: "Impact crater", site: "Landing site" }[f.type];
    sub = Lf.means ? `${Lf.means}` : typeName;
    facts = [["Type", typeName]];
    if (f.diameter) facts.push(["Diameter", f.diameter.toLocaleString() + " km"]);
    facts.push(["Latitude", `${Math.abs(f.lat).toFixed(1)}° ${f.lat >= 0 ? "N" : "S"}`], ["Longitude", `${Math.abs(f.lon).toFixed(1)}° ${f.lon >= 0 ? "E" : "W"}`]);
    if (f.diameter) facts.push(["Size from Earth", `${(f.diameter / 384400 * R2D * 60).toFixed(1)}′`]);
    about = Lf.about || "";
    myth = f.type === "mare" ? [["Astronomy", "Early telescope observers thought the dark plains were seas, so they were named maria, Latin for seas. They are lava that welled up and cooled 3 to 4 billion years ago."]] : [];
    if (f.name === "Mare Imbrium" || f.name === "Oceanus Procellarum" || f.name === "Mare Serenitatis" || f.name === "Mare Tranquillitatis")
      myth.push(["East Asia & Mesoamerica", "These dark seas form the shape many cultures see as a rabbit in the Moon, pounding medicine in China or rice cakes in Japan."]);
  } else if (o.milky) {
    sub = "Our own galaxy, seen from inside";
    facts = [["Type", "Barred spiral galaxy"], ["Diameter", "~100,000 ly"], ["Stars", "100–400 billion"], ["Sun's distance from centre", "~26,000 ly"]];
    about = KIND_INFO.milkyway + " The centre of the galaxy lies toward Sagittarius, where the band is brightest.";
    myth = [["Greece", "Hera's milk, spilled across the sky as she nursed the infant Heracles; the word galaxy comes from the Greek for milk."],
      ["China & Japan", "The Silver River that separates the Weaver Girl (Vega) and the Cowherd (Altair)."],
      ["Aboriginal Australia", "Its dark dust lanes trace the Emu in the Sky, stretching from the Southern Cross to Scorpius."],
      ["Cherokee", "The Way the Dog Ran: cornmeal spilled by a dog fleeing across the sky."]];
  } else if (o.unidentified) {
    const c = o.ext, k = KINDS[o.kind].label.toLowerCase();
    sub = `A soft glow that looks like a ${k}`;
    facts = [["Best guess", KINDS[o.kind].label], ["Size in photo", `${Math.round(2 * c.a)} × ${Math.round(2 * c.b)} px`], ["Shape", c.a / c.b > 3 ? "Long and thin" : c.a / c.b > 1.6 ? "Oval" : "Roundish"],
      ["Bright core", c.conc > 0.25 ? "Yes" : "No"], ["Stars inside", String(c.starsInside)]];
    if (S.solve) { const [ra, dec] = vecToRadec(S.solve.camera.unproject(c.x, c.y)); facts.push(["Right ascension", fmtRA(ra)], ["Declination", fmtDec(dec)]); }
    about = KIND_INFO[o.kind] + " Nightglass found this glow in your photo but couldn't match it to its catalog of " + DSOS.length + " famous objects." + (window.claude ? " Use Identify with Claude below the photo to have it recognised by appearance." : "");
  } else if (o.ai && !o.dso) {
    const a = o.ai;
    sub = a.type || KINDS[o.kind].label;
    facts = [["Type", a.type || KINDS[o.kind].label]];
    if (a.catalog) facts.push(["Catalog", a.catalog]);
    if (a.distance) facts.push(["Distance", a.distance]);
    if (a.constellation) facts.push(["Constellation", a.constellation]);
    facts.push(["Claude's confidence", Math.round(o.aiConf * 100) + "%"]);
    about = a.about || "";
    myth = Array.isArray(a.myth) ? a.myth.filter(m => m && m.text).map(m => [String(m.culture || "Lore"), String(m.text)]) : [];
  } else if (o.kind === "trail") {
    const g = trailGuess(o.trail);
    sub = "A streak of light that moved during the exposure";
    facts = [["Length in photo", `${Math.round(o.trail.length)} px`]];
    if (g.deg != null) facts.push(["Length on sky", g.deg.toFixed(1) + "°"]);
    about = "Something moved across the sky while the camera was collecting light. A steady, even line is usually a satellite catching sunlight, or an aircraft. Aircraft often leave a dashed or doubled line from their blinking lights. A meteor makes a short streak that may brighten and fade along its length. Phone Night mode exposures last several seconds, long enough to record all three.";
  } else if (o.light) {
    sub = "A bright disc that isn't the Moon";
    facts = [["Size", `${Math.round(o.rImg * 2)} px across`]];
    about = S.solve ? "Nightglass matched the stars in this photo, and the Moon isn't in this part of the sky at the time set. This bright disc is most likely a streetlight, a building light or a lens reflection." : "At the time set for this photo the Moon is new and invisible, so this bright disc is most likely a light. If the photo time is wrong, correct it under the image and Nightglass will check again.";
  } else if (o.kind === "unknown") {
    sub = "A point of light not matched to the catalog";
    facts = [["Brightness rank", `#${o.rank} in this photo`], ["Pixel position", `${Math.round(o.x)}, ${Math.round(o.y)}`]];
    about = "This could be a star, a planet, an aircraft or satellite, or a bright pixel from the camera sensor. Once Nightglass can match enough stars in a photo, points like this get names.";
  } else {
    const ds = o.dso, L = DSO_LORE[ds[0]], e = ds[8] || {};
    const typeName = L?.sub || e.sub || k.label, dist = L?.dist || redshiftDistance(e.rv);
    sub = typeName + ` in ${conName(ds[7])}`;
    const ids = [ds[0], e.ngc].filter((x, i, a) => x && a.indexOf(x) === i).join(" · ");
    const size = e.maj ? (e.min && e.min !== e.maj ? `${e.maj.toFixed(1)}′ × ${e.min.toFixed(1)}′` : `${e.maj.toFixed(1)}′`) : ds[6] >= 60 ? `${(ds[6] / 60).toFixed(1)}°` : `${ds[6]}′`;
    facts = [["Catalog", ids], ["Type", typeName]];
    if (e.hubble) facts.push(["Hubble type", e.hubble]);
    facts.push(["Distance", dist || "—"]);
    if (ds[5] < 99) facts.push(["Apparent magnitude", fmtMag(ds[5])]);
    facts.push(["Apparent size", size], ["Constellation", conName(ds[7])], ["Right ascension", fmtRA(ds[3])], ["Declination", fmtDec(ds[4])]);
    const others = (e.alt || []).filter(n => n !== ds[1]);
    if (others.length) facts.push(["Also called", others.join(", ")]);
    const gen = `${ds[1]} is ${e.hubble && hubbleText(e.hubble) ? hubbleText(e.hubble) : "a " + typeName.toLowerCase()} in ${conName(ds[7])}${ds[5] < 99 ? `, shining at magnitude ${fmtMag(ds[5])}` : ""}${e.maj ? ` and spanning ${size} of sky` : ""}.`;
    about = (L?.about || gen) + (ds[5] > 6 && ds[5] < 99 && !o.seen && !o.ai ? " It is too faint to see without binoculars or a telescope, so the ring shows its position rather than something visible in the photo." : "");
    myth = L?.myth?.length ? L.myth : CON_MYTH[ds[7]] ? [[CON_MYTH[ds[7]][0] + " · " + conName(ds[7]), CON_MYTH[ds[7]][1]]] : [];
  }
  $("#detailContent").innerHTML = `
    <div class="d-hero">
      <div style="min-width:0">
        <span class="d-type"><span class="ring${o.detected ? "" : " dashed"}"></span>${esc(k.label)}</span>
        <h1 class="d-name">${esc(o.name)}</h1>
        <p class="d-sub">${esc(sub)}</p>
      </div>
      <div class="d-crop-wrap"><canvas class="d-crop" id="crop" width="236" height="236"></canvas><small>In your photo</small></div>
    </div>
    <div class="d-body">
      <div class="facts">${facts.map(([a, b]) => `<div><span class="eyebrow">${esc(a)}</span><b>${esc(b)}</b></div>`).join("")}</div>
      ${about ? `<div class="d-sec"><h3>About</h3><p>${esc(about)}</p></div>` : ""}
      ${extra}
      ${myth.length ? `<div class="d-sec"><h3>Myth and lore</h3><div class="myths">${myth.map(([c, t]) => { const sk = storyFor(o, c); return `<div class="myth"><span class="eyebrow">${esc(c)}</span><p>${esc(t)}</p>${sk ? `<button class="learn-more" data-story="${sk}">Learn more <span aria-hidden="true">→</span></button>` : ""}</div>`; }).join("")}</div></div>` : ""}
      ${o.ai ? `<p class="footnote">Seen by Claude: recognised from its appearance in your photo${o.dso ? "; facts are from Nightglass's catalog" : "; facts written by Claude"}. Confidence ${Math.round(o.aiConf * 100)}%. The ring shows ${o.ell ? "the glow Nightglass measured" : "roughly where Claude saw it"}.</p>` : o.aiConfirmed ? `<p class="footnote">Claude also recognised this object in your photo.</p>` : ""}
    </div>`;
  // Crop of the enhanced photo around the object.
  const cc = $("#crop").getContext("2d"), r = o.ell ? Math.max(24, o.ell.a * 1.4) : o.rImg ? Math.max(24, o.rImg * 1.6) : Math.max(24, Math.hypot(S.W, S.H) * 0.03);
  cc.fillStyle = "#03050a"; cc.fillRect(0, 0, 236, 236);
  cc.drawImage(S.enhanced, o.x - r, o.y - r, 2 * r, 2 * r, 0, 0, 236, 236);
  if (o.kind === "moon") drawPhase($("#phaseCanvas"), o.body.illum, moonWaxing(S.date));
  d.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => { const t = S.objects.find(x => x.id === b.dataset.open); if (t) { history.back(); setTimeout(() => openDetail(t), 60); } }));
  d.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
  d.scrollTop = 0;
  d.classList.add("open"); d.setAttribute("aria-hidden", "false");
  history.pushState({ detail: o.id }, "");
}
// Phase diagram as seen from the northern hemisphere (lit on the right when waxing).
function drawPhase(c, k, waxing) {
  if (!c) return;
  const ctx = c.getContext("2d"), R = 66, cx = 80, cy = 80;
  ctx.clearRect(0, 0, 160, 160);
  ctx.fillStyle = "#1a2033"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
  const g = ctx.createRadialGradient(cx - 20, cy - 20, 10, cx, cy, R); g.addColorStop(0, "#f4efe2"); g.addColorStop(1, "#cfc7b4");
  ctx.fillStyle = g;
  const side = waxing ? 1 : -1, ex = R * Math.abs(1 - 2 * k);
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, side < 0);
  ctx.ellipse(cx, cy, ex, R, 0, Math.PI / 2, -Math.PI / 2, (k < 0.5) === (side > 0));
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(233,217,180,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R + 0.5, 0, 7); ctx.stroke();
}

// ---------------- Stories ----------------
// Which myth card has a full story: by object and culture, or by the constellation's own myth.
function storyFor(o, culture) {
  const id = o.milky ? "MilkyWay" : o.kind === "feature" ? "feature" : o.dso ? o.dso[0] : o.name;
  const k = STORY_LINKS[id + "|" + culture];
  if (k) return STORIES[k] ? k : null;
  const con = o.star ? o.star.con : o.dso ? o.dso[7] : null;
  if (con && CON_STORY[con] && CON_MYTH[con] && culture.startsWith(CON_MYTH[con][0] + " · ")) return CON_STORY[con];
  return null;
}

// A small star chart of the story's constellation, drawn from the catalog as the sky looks.
function storyArt(st) {
  if (!st.art) return "";
  const idx = catalogIndex();
  let names = [], segs = [];
  if (typeof st.art === "string") {
    const entry = CONSTELLATION_LINES.find(([c]) => c === st.art); if (!entry) return "";
    segs = entry[1]; names = [...new Set(segs.flat())];
  } else {
    names = st.art;
    if (st.artLine) for (let i = 1; i < names.length; i++) segs.push([names[i - 1], names[i]]);
    if (st.art.includes("Vega") && st.art.includes("Deneb")) segs = [["Vega", "Altair"], ["Altair", "Deneb"], ["Deneb", "Vega"], ["Tarazed", "Altair"], ["Altair", "Alshain"]];
  }
  const stars = names.map(n => idx.byName[n]).filter(Boolean); if (stars.length < 2) return "";
  const B = makeBasis(norm(stars.reduce((a, x) => [a[0] + x.v[0], a[1] + x.v[1], a[2] + x.v[2]], [0, 0, 0])));
  const pts = stars.map(x => { const t = tangent(B, x.v); return { x: t[0], y: -t[1], st: x }; });
  const minX = Math.min(...pts.map(p => p.x)), maxX = Math.max(...pts.map(p => p.x)), minY = Math.min(...pts.map(p => p.y)), maxY = Math.max(...pts.map(p => p.y));
  const W = 320, H = 200, pad = 22, k = Math.min((W - 2 * pad) / Math.max(1e-6, maxX - minX), (H - 2 * pad) / Math.max(1e-6, maxY - minY));
  const P = new Map(pts.map(p => [p.st.name, [pad + (p.x - minX) * k + ((W - 2 * pad) - (maxX - minX) * k) / 2, pad + (p.y - minY) * k + ((H - 2 * pad) - (maxY - minY) * k) / 2]]));
  const lines = segs.filter(([a, b]) => P.has(a) && P.has(b)).map(([a, b]) => `<line x1="${P.get(a)[0].toFixed(1)}" y1="${P.get(a)[1].toFixed(1)}" x2="${P.get(b)[0].toFixed(1)}" y2="${P.get(b)[1].toFixed(1)}"/>`).join("");
  const dots = pts.map(p => { const [x, y] = P.get(p.st.name), r = Math.max(1.6, 4.8 - 0.75 * p.st.mag), c = tempToRGB(SPECTRAL_TEMP[p.st.sp] || 7000);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="rgb(${c.join(",")})"><title>${esc(p.st.name)}</title></circle>`; }).join("");
  return `<figure class="s-art"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Star chart of the stars in this story"><g stroke="#9fb3ff" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round">${lines}</g>${dots}</svg></figure>`;
}

function openStory(key) {
  const st = STORIES[key]; if (!st) return;
  const el = $("#story");
  const minutes = Math.max(1, Math.round(st.body.join(" ").split(/\s+/).length / 200));
  $("#storyContent").innerHTML = `
    <header class="s-head">
      <span class="eyebrow s-culture">${esc(st.culture)}</span>
      <h1 class="s-title">${esc(st.title)}</h1>
      <p class="s-meta">${minutes} min read</p>
    </header>
    ${storyArt(st)}
    <div class="s-body">${st.body.map(p => `<p>${esc(p)}</p>`).join("")}</div>
    <aside class="s-where"><span class="eyebrow">Where to see it</span><p>${esc(st.where)}</p></aside>
    <p class="s-note">${esc(st.note)}</p>`;
  el.scrollTop = 0;
  el.classList.add("open"); el.setAttribute("aria-hidden", "false");
  history.pushState({ story: key }, "");
}
function closeStory(fromPop) {
  const el = $("#story");
  if (!el.classList.contains("open")) return false;
  el.classList.remove("open"); el.setAttribute("aria-hidden", "true");
  if (!fromPop) { S.ignoreNextPop = true; history.back(); } // the history step this causes isn't a second "back"
  return true;
}

function closeDetail(fromPop) {
  const d = $("#detail");
  if (!d.classList.contains("open")) return;
  d.classList.remove("open"); d.setAttribute("aria-hidden", "true");
  if (!fromPop) history.back();
}

// ---------------- Sample sky ----------------
// Renders a deliberately hazy, noisy simulated phone photo of Orion and Taurus from the catalog.
function makeSampleSky(date, view = { ra: 5.55, dec: 9, fovH: 74, roll: -13 }) {
  const W = 1800, H = 1200;
  const fovH = view.fovH, roll = view.roll * D2R, s = (W / 2) / Math.tan(fovH / 2 * D2R);
  const cam = new Camera(view.center || radecToVec(view.ra, view.dec), s * Math.cos(roll), s * Math.sin(roll), 0, 0, W, H, -0.025);
  const buf = [new Float32Array(W * H), new Float32Array(W * H), new Float32Array(W * H)];
  let seed = 42; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return u - 3; };
  const splat = (x, y, flux, rgb, sig) => {
    const R = Math.ceil(sig * 3.5);
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const g = flux * Math.exp(-((X - x) ** 2 + (Y - y) ** 2) / (2 * sig * sig)), p = Y * W + X;
      buf[0][p] += g * rgb[0] / 255; buf[1][p] += g * rgb[1] / 255; buf[2][p] += g * rgb[2] / 255;
    }
  };
  const fluxOf = m => 210 * Math.pow(10, -0.4 * (m - 0.3));
  for (const st of catalogIndex().stars) {
    const p = cam.project(st.v); if (!p || p[0] < -10 || p[1] < -10 || p[0] > W + 10 || p[1] > H + 10) continue;
    const rgb = tempToRGB(SPECTRAL_TEMP[st.sp]);
    splat(p[0], p[1], fluxOf(st.mag), rgb, 1.5 + Math.max(0, 1.5 - st.mag) * 0.5);
  }
  // Pleiades members and the Orion Nebula glow.
  const m45 = cam.project(radecToVec(3.7833, 24.117));
  if (m45) for (let i = 0; i < 9; i++) splat(m45[0] + gauss() * 9, m45[1] + gauss() * 7, fluxOf(3.6 + rnd() * 1.6), [200, 215, 255], 1.4);
  const m42 = cam.project(radecToVec(5.5881, -5.391));
  if (m42) { splat(m42[0], m42[1], 22, [255, 150, 190], 7); splat(m42[0], m42[1], 60, [230, 230, 255], 1.6); }
  for (const b of solarSystem(date)) {
    const p = cam.project(b.vec); if (!p || p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) continue;
    if (b.kind === "moon") {
      // An overexposed Moon with glare, lit from the Sun's direction and turned to match the sky.
      const R = s * Math.tan(Math.asin(MOON_RADIUS_KM / b.distKm));
      const pS = cam.project(norm(b.vec.map((x, i) => x + 0.01 * sunVector(date)[i]))), pN = cam.project(norm([b.vec[0], b.vec[1], b.vec[2] + 0.01]));
      const litDir = Math.atan2(pS[1] - p[1], pS[0] - p[0]), th = Math.atan2(pN[0] - p[0], -(pN[1] - p[1]));
      paintMoon(buf, W, H, p[0], p[1], R, th, litDir, b.illum, 900, 70);
      continue;
    }
    splat(p[0], p[1], fluxOf(b.mag) * 1.4, b.name === "Mars" ? [255, 170, 120] : [255, 245, 225], 2);
  }
  // Faint background stars.
  for (let i = 0; i < 2600; i++) splat(rnd() * W, rnd() * H, fluxOf(4.2 + rnd() * 2.6), tempToRGB(3500 + rnd() * 9000), 1.2);
  // Sky glow, haze and noise.
  const img = new ImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) {
    const t = y / H, glow = Math.pow(t, 2.2);
    const base = [28 + 46 * glow, 30 + 36 * glow, 44 + 20 * glow];
    // Tree line silhouette.
    for (let x = 0; x < W; x++) {
      const p = y * W + x, k = p * 4;
      const ridge = H * 0.955 - 26 * Math.sin(x / 110) - 14 * Math.sin(x / 37 + 1) - (x > 1180 && x < 1320 ? 90 * Math.sin((x - 1180) / 140 * Math.PI) : 0);
      if (y > ridge) { const n = gauss() * 3; d[k] = 10 + n; d[k + 1] = 9 + n; d[k + 2] = 12 + n; d[k + 3] = 255; continue; }
      const n = gauss() * 4.5, haze = 0.75;
      d[k] = base[0] + buf[0][p] * haze + n + gauss() * 2;
      d[k + 1] = base[1] + buf[1][p] * haze + n + gauss() * 2;
      d[k + 2] = base[2] + buf[2][p] * haze + n + gauss() * 2;
      d[k + 3] = 255;
    }
  }
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  c.getContext("2d").putImageData(img, 0, 0);
  return c;
}

// A telephoto close-up of the Moon, exposed for its surface.
function makeMoonCloseup(date) {
  const W = 1600, H = 1200, R = 470, th = 22 * D2R;
  const mb = solarSystem(date).find(b => b.kind === "moon");
  const litDir = th + (moonWaxing(date) ? 0 : Math.PI) + 4 * D2R;
  const buf = [new Float32Array(W * H), new Float32Array(W * H), new Float32Array(W * H)];
  paintMoon(buf, W, H, W * 0.52, H * 0.5, R, th, litDir, mb.illum, 128, 0);
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const img = new ImageData(W, H), d = img.data;
  for (let p = 0; p < W * H; p++) {
    const n = (rnd() + rnd() + rnd() - 1.5) * 5;
    d[p * 4] = 6 + buf[0][p] + n; d[p * 4 + 1] = 7 + buf[1][p] + n; d[p * 4 + 2] = 11 + buf[2][p] + n; d[p * 4 + 3] = 255;
  }
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  c.getContext("2d").putImageData(img, 0, 0);
  return c;
}

// A telescope view of a spiral galaxy with a small companion: no bright catalog stars in frame.
function makeGalaxySample() {
  const W = 1600, H = 1200, cx = 760, cy = 590, Rd = 150, inc = 0.78, pa = -25 * D2R;
  let seed = 51; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return u - 3; };
  const R = new Float32Array(W * H), G = new Float32Array(W * H), B = new Float32Array(W * H);
  const cp = Math.cos(pa), sp = Math.sin(pa);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - cx, dy = y - cy, u = dx * cp + dy * sp, v = (-dx * sp + dy * cp) / inc;
    const r = Math.hypot(u, v), th = Math.atan2(v, u);
    if (r > Rd * 4.5) continue;
    // Two logarithmic spiral arms with knots of star formation.
    const armPhase = th - Math.log(Math.max(r, 8) / 30) / Math.tan(16 * D2R);
    const arm = Math.pow(0.5 + 0.5 * Math.cos(2 * armPhase), 6) * Math.exp(-r / (Rd * 1.3)) * (r > 25 ? 1 : r / 25);
    const disc = Math.exp(-r / Rd) * 0.35, bulge = Math.exp(-Math.pow(r / 22, 0.8)) * 2.2;
    const knots = arm > 0.15 ? Math.max(0, Math.sin(u * 0.21) * Math.sin(v * 0.17) - 0.6) * arm * 2 : 0;
    const p = y * W + x;
    R[p] += 70 * (bulge * 1.15 + disc + arm * 0.7 + knots * 1.6); G[p] += 70 * (bulge + disc + arm * 0.85 + knots * 0.7); B[p] += 70 * (bulge * 0.75 + disc * 1.05 + arm * 1.25 + knots * 1.1);
  }
  // Companion galaxy at the end of one arm.
  const kx = cx + 250, ky = cy - 150;
  for (let y = ky - 120; y < ky + 120; y++) for (let x = kx - 120; x < kx + 120; x++) {
    const r = Math.hypot(x - kx, (y - ky) * 1.25), p = y * W + x, v = Math.exp(-Math.pow(r / 14, 0.8)) * 1.6 + Math.exp(-r / 40) * 0.25;
    R[p] += 70 * v * 1.1; G[p] += 70 * v; B[p] += 70 * v * 0.8;
  }
  // Faint field stars (magnitude 10+ in a real telescope view).
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = rnd() * H, f = 20 + Math.pow(rnd(), 4) * 260, t = tempToRGB(3500 + rnd() * 8000), sg = 1.3 + f / 300;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const g = f * Math.exp(-((X - x) ** 2 + (Y - y) ** 2) / (2 * sg * sg)), p = Y * W + X;
      R[p] += g * t[0] / 255; G[p] += g * t[1] / 255; B[p] += g * t[2] / 255;
    }
  }
  const img = new ImageData(W, H), d = img.data;
  for (let p = 0; p < W * H; p++) {
    const n = gauss() * 3.2;
    d[p * 4] = 14 + R[p] * 0.55 + n; d[p * 4 + 1] = 15 + G[p] * 0.55 + n; d[p * 4 + 2] = 20 + B[p] * 0.55 + n; d[p * 4 + 3] = 255;
  }
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  c.getContext("2d").putImageData(img, 0, 0);
  return c;
}

// A telescope close-up of the Pleiades: bright saturated stars wrapped in a blue reflection nebula.
function makePleiadesSample() {
  const W = 1600, H = 1200, fovH = 2.4, roll = 8 * D2R, s = (W / 2) / Math.tan(fovH / 2 * D2R);
  const cam = new Camera(radecToVec(3.7833, 24.18), s * Math.cos(roll), s * Math.sin(roll), 0, 0, W, H, 0);
  const R = new Float32Array(W * H), G = new Float32Array(W * H), B = new Float32Array(W * H);
  let seed = 45; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const add = (x, y, f, rgb, sg, R0 = Math.ceil(sg * 3.5)) => {
    for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) {
      const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const g = f * Math.exp(-((X - x) ** 2 + (Y - y) ** 2) / (2 * sg * sg)), p = Y * W + X;
      R[p] += g * rgb[0]; G[p] += g * rgb[1]; B[p] += g * rgb[2];
    }
  };
  const members = catalogIndex().stars.filter(st => ["Alcyone","Atlas","Electra","Maia","Merope","Taygeta","Pleione","Celaeno","Asterope"].includes(st.name));
  // Reflection nebula: broad blue glow around the bright members, with wispy texture.
  for (const st of members) { const p = cam.project(st.v); if (p) add(p[0], p[1], 95 * Math.pow(10, -0.2 * (st.mag - 3)), [0.25, 0.55, 1], 150, 420); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; const w = 0.6 + 0.8 * vnoise(x / 70, y / 70) * vnoise(x / 23 + 4, y / 31); R[p] *= w; G[p] *= w; B[p] *= w; }
  for (const st of members) { const p = cam.project(st.v); if (p) add(p[0], p[1], 2600 * Math.pow(10, -0.4 * (st.mag - 3)), [0.8, 0.9, 1], 3.2 + Math.max(0, 4.5 - st.mag)); }
  for (let i = 0; i < 700; i++) add(rnd() * W, rnd() * H, 15 + Math.pow(rnd(), 5) * 500, tempToRGB(3500 + rnd() * 8000).map(v => v / 255), 1.3);
  const img = new ImageData(W, H), d = img.data;
  for (let p = 0; p < W * H; p++) { const n = (rnd() + rnd() + rnd() - 1.5) * 6; d[p * 4] = 8 + R[p] + n; d[p * 4 + 1] = 10 + G[p] + n; d[p * 4 + 2] = 18 + B[p] + n; d[p * 4 + 3] = 255; }
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  c.getContext("2d").putImageData(img, 0, 0);
  return c;
}

const SAMPLES = {
  orion: { title: "Orion & Taurus", date: () => new Date(), make: d => makeSampleSky(d) },
  moonsky: { title: "Crescent Moon & Jupiter", date: () => new Date(SAMPLE_MOON_SKY_DATE), make: d => {
    const mb = solarSystem(d).find(b => b.kind === "moon"), v = solarSystem(d).find(b => b.name === "Jupiter");
    return makeSampleSky(d, { center: norm(mb.vec.map((x, i) => x * 0.55 + v.vec[i] * 0.45)), fovH: 58, roll: 9 });
  } },
  pleiades: { title: "Pleiades (telescope)", date: () => new Date(), make: () => makePleiadesSample() },
  galaxy: { title: "Spiral galaxy (telescope)", date: () => new Date(), make: () => makeGalaxySample() },
  moonclose: { title: "Moon close-up", date: () => new Date(SAMPLE_MOON_CLOSE_DATE), make: d => makeMoonCloseup(d) },
};
const SAMPLE_MOON_SKY_DATE = "2027-06-09T19:00:00Z"; // crescent Moon 5.5° from Jupiter
const SAMPLE_MOON_CLOSE_DATE = "2026-12-19T19:00:00Z"; // waxing gibbous, 75% lit

// ---------------- Wiring ----------------
function onFile(e) {
  const f = e.target.files && e.target.files[0]; e.target.value = "";
  if (!f) return;
  // Phones stamp new camera photos with the capture time; library photos keep their file date.
  const when = f.lastModified ? new Date(f.lastModified) : new Date();
  run(f, when, false);
}
$("#cam").addEventListener("change", onFile);
$("#lib").addEventListener("change", onFile);
$("#libBtn").addEventListener("click", openLibrary);
$("#libBack").addEventListener("click", () => show("home"));
$("#libGrid").addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  e.preventDefault(); libAction(b.closest(".lib-card"), b.dataset.act);
});
$("#libGrid").addEventListener("submit", e => { e.preventDefault(); const card = e.target.closest(".lib-card"); libRename(card, e.target.querySelector("input").value); });
document.addEventListener("click", e => { if (e.target.closest("[data-go-library]")) openLibrary(); });
$("#resultBack").addEventListener("click", () => (S.entry && S.cameFromLibrary ? openLibrary() : show("home")));
$("#detailBack").addEventListener("click", () => closeDetail(false));
addEventListener("popstate", () => {
  if (S.ignoreNextPop) { S.ignoreNextPop = false; return; }
  if (!closeStory(true)) closeDetail(true);
});
$("#storyBack").addEventListener("click", () => closeStory(false));
document.querySelectorAll("[data-redlight]").forEach(b => b.addEventListener("click", () => {
  document.body.classList.toggle("redlight");
  try { localStorage.setItem("ng-red", document.body.classList.contains("redlight") ? "1" : "0"); } catch {}
}));
try { if (localStorage.getItem("ng-red") === "1") document.body.classList.add("redlight"); } catch {}
$("#toggleLabels").addEventListener("click", e => { S.showLabels = !S.showLabels; e.currentTarget.setAttribute("aria-pressed", S.showLabels); draw(); });
$("#toggleLines").addEventListener("click", e => { S.showLines = !S.showLines; e.currentTarget.setAttribute("aria-pressed", S.showLines); draw(); });
const cmp = $("#compare");
const hold = v => e => { e.preventDefault(); S.compare = v; cmp.classList.toggle("held", v); draw(); };
cmp.addEventListener("pointerdown", hold(true));
["pointerup", "pointerleave", "pointercancel"].forEach(ev => cmp.addEventListener(ev, hold(false)));
cmp.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") hold(true)(e); });
cmp.addEventListener("keyup", hold(false));
$("#filters").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  const k = b.dataset.kind; S.hidden.has(k) ? S.hidden.delete(k) : S.hidden.add(k);
  b.setAttribute("aria-pressed", !S.hidden.has(k)); draw();
});
$("#objlist").addEventListener("click", e => {
  const b = e.target.closest(".objrow"); if (!b) return;
  const o = S.objects.find(x => x.id === b.dataset.id); if (o) { if (!o._s) drawNow(); openDetail(o); }
});
$("#obsTime").addEventListener("change", e => {
  const d = new Date(e.target.value); if (isNaN(d)) return;
  S.date = d;
  if (S.brightLight && !S.moon && !S.solve) { S.moon = S.brightLight; S.brightLight = null; }
  if (S.moon && solarSystem(S.date).find(b => b.kind === "moon").illum < 0.03) { S.brightLight = S.moon; S.moon = null; }
  if (S.moon && (!S.solve || S.solve.anchoredOnMoon)) S.solve = moonAnchoredSolve(S.moon, S.detections, S.W, S.H, S.date);
  checkMoonAgainstSky();
  S.moonSurface = readMoonSurface(S.moon, S.date);
  buildObjects(); renderResult(); draw();
  if (S.entry) Library.init().then(lib => lib && lib.update(S.entry.id, { takenAt: S.date.toISOString(), summary: summaryText(S.objects) })).catch(() => {});
});

buildHome();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
