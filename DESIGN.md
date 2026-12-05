# saagnik-mondal.me: design plan (v10, "Identity scan")

History: v3 (DNA) cartoonish; v4 copied content.software; v5 grounded, liked; v6/v7 3D chess;
v8 knight's tour; v9 denoised name. v10 follows Saagnik's own brief: a cinematic, hologram
opening, like a film's title sequence. Older versions are in `archive/`.

## The opening (about 8 seconds, amber hologram, silent)
1. **Boot.** Black screen with cinema bars, scanner corners, a flicker of glitch.
2. **Scan.** A light beam sweeps down a 3D face, revealing it as points and a wireframe.
   The face is MediaPipe's canonical face mesh (468 landmarks, 1,365 edges, 898 triangles,
   Apache-2.0, `vendor/mediapipe/`). It is an anonymous model face, not Saagnik's.
3. **Turn.** The face turns about 50° to show it is 3D, with glitch slices.
4. **Burst.** The face explodes into particles with a double shockwave and a bloom spike.
5. **Signature.** The particles gather into Saagnik's handwritten signature
   (`public/signature.png`), flip round to face the camera, and a flare sweeps across.
   "SAAGNIK MONDAL" fades in below.
6. **Name.** The cinema bars open and the signature unwinds, left to right, into the words
   "Saagnik Mondal": every particle flies to a point on the hero heading, drawn in its own
   fonts at its exact place on screen (`src/intro/name.ts`). Once the points have formed the
   name, the real heading fades in where they are and the points fade out. Nothing scatters,
   and nothing is left behind or on top of the name. The canvas then hides and stops drawing,
   and the signature shows as the logo in the header.

HUD numbers are the real ones being drawn: landmarks passed by the beam, the mesh counts,
the current yaw, and the time code. Any scroll, key, click or Skip jumps to the signature.
It plays on every page load ("Replay intro" in the hero plays it again). With reduced
motion, or without WebGL, it is skipped.

## The page
The whole site is dark, like the opening: near-black page `#0A0908`, warm white text, cards
`#131110`, hologram amber `#FF8A3D` and signal orange. A fine film grain moves over
everything. (In Tailwind, `paper` is now the dark page colour and `ink` the light text.)
- A title strip after the hero: "Machine learning · Calibration · Retrieval · Computer
  vision · MLOps · Research" scrolling in large serif, outlined and amber in turn.
- Each section opens like a film chapter card: "Chapter 01" in amber with a line drawing
  across, then the title in large Instrument Serif rising word by word. Its cards sit below
  in two columns, and a soft amber light follows the cursor across each card.
- Hero: dark, "Saagnik" in Geist and "Mondal" in Instrument Serif italic (amber), formed by
  the opening's particles, then the tagline and two buttons.
- Logo: the signature (bold version, `public/signature-bold.png`), tinted by CSS mask.
- Every project card opens with a small hologram panel drawn in SVG from the project itself:
  the 21 hand landmarks (ISL Call), the data pipeline (medical), a question pulling its
  nearest passages (RAG), 100 squares with the overlapping share lit (leakcheck), and one
  fraud case among 111 normal ones (fraud).
- Sections keep the v5 content and citations, with Instrument Serif headings.

## Kept from v5
- Every number cites its source: [n] popovers and the References list.
- Colours: warm paper `#F2EFE9`, ink `#121212`, and one signal orange `#FF4F00` plus hologram amber
  `#FF8A3D` and black for the opening and hero.
- Fonts: Geist and Geist Mono, with Instrument Serif for section titles and the tagline.
- `/llms.txt` and `/cv.json` for agents.

## Performance
- The page is about 104 kB gzip; three.js and the opening load after it (about 149 kB gzip).
- Pixel ratio capped at 1.5; bloom at a third of the screen size; 15,000 points on desktop,
  7,000 on phones. The timeline runs on real time, so a slow device skips frames, not time.
- After the opening the canvas is hidden and stops drawing.

## Files
| File | What it holds |
|---|---|
| `src/intro/hologram.ts` | the three.js scene, shaders and timeline |
| `src/intro/Intro.tsx` | the HUD, cinema bars and skip |
| `src/intro/name.ts` | the hero heading drawn offscreen and sampled as particle targets |
| `src/intro/faceMesh.ts`, `counts.ts` | the face mesh (made by `scripts/face-mesh.mjs`) |
| `src/intro/mark.ts`, `src/ui/Mark.tsx` | the signature: particle targets and the logo |
| `src/ui/Holo.tsx` | the hologram panels on project cards |
| `src/sections/Hero.tsx` | the hero and "In short" |
