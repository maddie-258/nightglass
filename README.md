# Nightglass

A phone app that takes a photo of the night sky, cleans it up, works out which part of the sky you photographed, and circles what it finds in colour-coded rings. Tap any ring to open a page of facts and mythology.

| Ring | Meaning |
|---|---|
| Gold | Star |
| Teal | Planet |
| Violet | Galaxy |
| Pink | Nebula |
| Green | Star cluster |
| Silver | Moon |
| Parchment | Feature on the Moon (sea, crater, landing site) |
| Blue dashed outline | Light trail: satellite, aircraft or meteor |
| Dashed | Predicted position (calculated, but nothing bright detected there) |
| Grey dotted | Point of light that couldn't be identified |

## How it works

Enhancement, star matching, the Moon and glow detection all run on the phone. The only time a photo leaves the device is step 6: in the claude.ai version, Nightglass can send a downsized copy to Claude to recognise objects, and Claude asks your permission the first time.

1. **Enhance (brighten only).** The picture keeps everything in your photo, sky glow included. The app measures the sky level on a very coarse 6×4 grid, which follows gradients across the frame but is far too coarse to mistake a nebula or galaxy for sky. It then brightens only what stands above that level: faint stars, nebulae, galaxies and the Milky Way get about 3.5× brighter, and bright stars are eased toward white. No pixel ever ends up darker than in the original. (Star detection uses a separate background-corrected copy internally; it is never shown.)
2. **Detect.** It finds local brightness peaks above the noise level, measures each one against its surrounding sky, and rejects hot pixels and the edges of trees and buildings.
3. **Plate-solve.** The catalog holds every naked-eye star, about 9,100 from the Yale Bright Star Catalogue. Triangles formed by the brightest detected points are compared, by shape, with about 200,000 catalog triangles: every triangle of the stars brighter than magnitude 3.6, plus smaller patterns of stars to magnitude 4.6 at three scales, for zoomed-in shots. Bright planets, positioned for the photo's date, count as landmarks too. Each candidate gets a quick screen against chance, then a full check. Going from the brightest catalog star in the frame downward, the check asks whether each star is where the candidate predicts. It adds up the log-odds against coincidence, at whatever depth the photo reaches, and accepts a match only at odds of about a billion to one or better. Labels are then given only down to the faintest stars the photo actually shows. Hot pixels (single stuck-bright sensor pixels) are filtered out first, since they otherwise look like stars. The app doesn't need GPS, a compass or a camera model; it works out zoom and rotation from the stars themselves.
4. **The Moon.** A bright disc is checked for being the Moon. Its size and centre come from the widest span of the lit region, because at any phase the two horn tips sit on a full diameter; a circle fit refines this for large Moons. The app measures how much is lit and which side faces the Sun, and protects the Moon from the brightening step so its seas and craters keep their detail. It is then checked against the date: the Moon can't be seen at new Moon, and if the stars have been identified it must sit where the Moon really is. A disc that fails these checks is a bright star, planet or streetlight.
   - **Close-ups:** when the Moon is large in the frame, its rotation is found by matching the pattern of dark seas, after correcting for the lighting. Seas, major craters and the Apollo 11 site are then labeled.
   - **Moon as a landmark:** when there aren't enough stars for a normal match, the Moon's calculated position and size fix where the camera points and how far it is zoomed. Each pairing of a detected point with a catalog star then fixes the rotation, and the sunlit edge narrows it down. With a crescent or gibbous Moon, 3–4 bright stars or planets are often enough.
5. **Glows.** Galaxies, nebulae, star clusters and the Milky Way are found directly in the image: stars are filtered out, and each remaining soft glow gets an outline fitted to its shape. Its type is guessed from colour (pink hydrogen glow means a nebula), a bright core (a galaxy), stars crowded inside (a cluster), or a long band along the galactic plane (the Milky Way). Glare around bright stars and horizon glow are rejected. When the sky is solved, glows are matched to a catalog of more than 100 famous deep-sky objects. Glows that can't be matched are still outlined and labeled by type.
6. **Identify with Claude** (only in the claude.ai version). When the star pattern can't be matched, as in a zoomed-in telescope photo of a galaxy, or when a glow is left unnamed, the app shows the enhanced photo to Claude. Claude names famous objects by their appearance. Its answers are snapped onto the outlines measured on the phone, linked to catalog facts where possible, and marked "seen by Claude" with a confidence score. Low-confidence names are shown as "Possibly …". The first time, Claude asks permission; you can also run it from the button under the photo. When the star pattern couldn't be matched on its own, Claude also names the bright stars and planets it recognises. Two or three of those fix exactly where the camera pointed. The app tries every pair, so one wrong name is outvoted, and accepts the result only if other stars Claude didn't name land exactly where they should. The app's own catalog then labels everything else.
7. **Telescope close-ups.** A zoomed-in photo of a galaxy or nebula shows only stars far fainter than the naked-eye catalog. These photos are matched against the faint stars (ESA Gaia, brighter than magnitude 13.5) around the 451 most-photographed deep-sky objects, with the same billion-to-one evidence rule. A galaxy is named only when its surrounding star pattern confirms it, never from its look alone.
8. **Label.** With the sky solved, the app projects 30 galaxies, nebulae and clusters and 25 constellation figures onto the photo. It also projects the planets and the Moon, using orbital elements calculated for the photo's timestamp.

## Stories

The most significant myths have a **Learn more** button that opens the full story: 22 retellings, including Orion and the Scorpion, the Seven Sisters, Matariki, the Cowherd and the Weaver Girl, Perseus and Andromeda, Māui's fishhook, Chang'e, the Mi'kmaq bear hunt, Hōkūleʻa and the Emu in the Sky. Each has a star chart drawn from the catalog, where to see it in the sky, and a note on where the retelling comes from. Stories are in `src/stories.js`; `STORY_LINKS` and `CON_STORY` decide which myth cards get the button.

## Library

Every photo you analyse is saved automatically to **My library** with all its labels and anything Claude recognised, under a name worked out from what's in it ("Pleiades", "Orion & Taurus", "Moon & Jupiter"). Tap a photo to reopen it, or use **Rename** and **Delete** under it. Reopening reuses Claude's earlier answer instead of asking again.

- **claude.ai version:** the library is saved privately to your Claude account, so it's the same on your iPad and other devices. Photos are stored as files in the artifact; the entries live in a part of its database only you can read.
- **Installed version:** the library is saved on the device (IndexedDB). It isn't shared between devices.

## Install on your phone

Open **https://maddie-258.github.io/nightglass/** on your phone or iPad.

- **iPhone or iPad (Safari):** tap Share, then **Add to Home Screen**.
- **Android (Chrome):** tap the ⋮ menu, then **Install app** or **Add to Home screen**.

It then opens full screen with its own icon and works offline. This public version can't call Claude, so zoomed-in photos of a single galaxy or nebula get an outline and a type, but no name. Its library is kept on the device.

## Tips for photos that identify well

- Use Night mode and hold the phone still, or prop it against something.
- Get at least five bright stars in the frame. Wide shots work better than zoomed ones.
- The planet positions use the photo's file time. If that's wrong (for example, for a photo sent through a messaging app), correct it under **Photo taken** on the results screen.

## Developing

The source is in `src/`. After editing, rebuild with:

```bash
python3 build.py
```

This writes `index.html` (the installable app) and `dist/artifact.html` (the same app as a single page body). To publish the site to GitHub Pages, run `./deploy.sh`; committing to `main` does this automatically. To preview locally:

```bash
python3 -m http.server 8765
```

## Data

- **Stars:** Yale Bright Star Catalogue, 5th revised edition (Hoffleit & Warren 1991), via the Harvard–Smithsonian Center for Astrophysics.
- **Galaxies, nebulae and clusters:** [OpenNGC](https://github.com/mattiaverga/OpenNGC) by Mattia Verga, licensed CC BY-SA 4.0. Nightglass keeps 2,176 of its objects (`src/ngc.js`); that data file is shared under the same licence.
- **Faint stars around 451 well-known deep-sky objects** (`fields.bin`): this work has made use of data from the European Space Agency (ESA) mission Gaia (https://www.cosmos.esa.int/gaia), processed by the Gaia Data Processing and Analysis Consortium (DPAC, https://www.cosmos.esa.int/web/gaia/dpac/consortium). Funding for the DPAC has been provided by national institutions, in particular the institutions participating in the Gaia Multilateral Agreement.
- The 208 star names and stories, the hand-written deep-sky stories and the Moon features are curated in `src/data.js` and `src/moon.js`.

## Limits

- Telescope close-ups are confirmed for the 451 best-known targets (all Messier objects plus the brightest galaxies and named nebulae). Views narrower than about half a degree, or of other objects, may not have enough catalogued stars to confirm; then the glow is outlined and labelled by type, and on claude.ai Claude suggests a name, which is shown as "possibly" unless the catalog shape agrees.
- Reading the Moon's surface needs it exposed for the Moon: in your camera app, tap and hold on the Moon and slide the exposure down. A burnt-out white disc is still recognised, but its features can't be read.
- The Moon features are matched against a simplified map of its dark seas, which ignores the Moon's small monthly wobble (libration). Labels near the edge can be off by a few percent of the Moon's width.
- The self-hosted version can't call Claude, so zoomed-in photos of a single galaxy or nebula get an outline and a type ("Unidentified galaxy") but no name.
- Galaxy and nebula rings mark calculated positions. Many of these objects are too faint to show in a phone photo.
- Distances and physical figures are rounded published values. Several, such as Betelgeuse's distance and Deneb's distance, have large uncertainties.
