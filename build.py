#!/usr/bin/env python3
"""Builds Nightglass.

  index.html          installable web app (PWA), served with manifest.json, sw.js and icons/
  dist/artifact.html  the same app as one self-contained page body

Run:  python3 build.py
"""
import math, os, struct, zlib

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
read = lambda name: open(os.path.join(SRC, name), encoding="utf-8").read()

shell = read("shell.html")
script = "\n".join(read(n) for n in ["data.js", "ngc.js", "deepsky.js", "bsc.js", "astro.js", "deepfield.js", "vision.js", "moon.js", "library.js", "stories.js", "app.js"])
body = shell + "\n<script>\n" + script.replace("</script", "<\\/script") + "\n</script>\n"

head = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#05070d">
<meta name="description" content="Photograph the night sky and identify its stars, planets, galaxies and nebulae.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Nightglass">
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/svg+xml" href="icons/star.svg">
<link rel="apple-touch-icon" href="icons/icon-180.png">
</head>
<body>
"""
with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
    f.write(head + body + "</body>\n</html>\n")
os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
with open(os.path.join(ROOT, "dist", "artifact.html"), "w", encoding="utf-8") as f:
    f.write(body)

# ---------------- Icons (drawn procedurally, written as PNG) ----------------
def png(path, size):
    px = bytearray()
    cx = cy = size / 2
    rng = 12345
    stars = []
    for _ in range(26):
        rng = (rng * 1103515245 + 12345) % 2**31; x = rng / 2**31
        rng = (rng * 1103515245 + 12345) % 2**31; y = rng / 2**31
        rng = (rng * 1103515245 + 12345) % 2**31; b = rng / 2**31
        stars.append((x * size, y * size, 0.25 + b * 0.75))
    ring_r, ring_w = size * 0.27, size * 0.022
    for j in range(size):
        px.append(0)
        for i in range(size):
            x, y = i + 0.5, j + 0.5
            t = math.hypot(x - cx, y - size * 0.15) / size
            r, g, b = 18 - 13 * min(1, t), 26 - 19 * min(1, t), 51 - 38 * min(1, t)
            for sx, sy, sb in stars:
                d = math.hypot(x - sx, y - sy) / size
                v = sb * math.exp(-(d * 160) ** 2) * 255
                r += v; g += v; b += v
            # central star with glow
            d = math.hypot(x - cx, y - cy) / size
            core = math.exp(-(d * 30) ** 2) * 255 + math.exp(-(d * 9) ** 2) * 60
            r += core; g += core * 0.93; b += core * 0.78
            # gold ring
            dr = abs(math.hypot(x - cx, y - cy) - ring_r)
            a = max(0.0, 1 - dr / ring_w)
            glow = math.exp(-(dr / (ring_w * 3)) ** 2) * 0.35
            k = min(1.0, a + glow)
            r = r * (1 - k) + 255 * k; g = g * (1 - k) + 205 * k; b = b * (1 - k) + 107 * k
            px += bytes((min(255, int(r)), min(255, int(g)), min(255, int(b))))
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
    raw = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) \
        + chunk(b"IDAT", zlib.compress(bytes(px), 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(raw)

icons = os.path.join(ROOT, "icons")
os.makedirs(icons, exist_ok=True)
for s in (180, 192, 512):
    p = os.path.join(icons, f"icon-{s}.png")
    if not os.path.exists(p):
        png(p, s)
# Base64 copy of the star fields for hosts that don't serve binary files (the claude.ai artifact).
import base64
if os.path.exists(os.path.join(ROOT, "fields.bin")):
    with open(os.path.join(ROOT, "dist", "fields.txt"), "w") as f:
        f.write(base64.b64encode(open(os.path.join(ROOT, "fields.bin"), "rb").read()).decode())
print("Built index.html, dist/artifact.html, dist/fields.txt and icons/")
