# v12 · light and clean (6 Dec 2026)

Saagnik compared the site with content.software: theirs is "smooth and clean", ours was
"complicated contents and heavy" and generic, and nothing said AI at a glance. So everything
after the opening was rebuilt light (the dark v11 is in `archive/v11-dark/`):

- **Lights on:** the opening still ends in the dark with the particles forming the name. After
  it, the hero turns light (`useLit` in `sections/Hero.tsx`). Colours are CSS variables;
  a `.dark` scope keeps the opening and the app windows dark.
- **Backdrop:** warm light (peach, apricot, rose) drifting slowly behind the page.
- **Copied from content.software, behaviour by behaviour (6 Dec 2026).** Saagnik asked for their
  site's behaviours in detail, so their page, build script, notes demo, articles and FAQ were
  studied. What they do, and what this site now does:
  - **The build plays once** (`ui/build.ts`). Each piece (`data-type` text, `data-block` chips,
    tables, windows) is built the first time it scrolls into view. Pieces already scrolled past
    are simply in place, and nothing replays on the way back up.
  - **Agents type the text in.** Cursors labelled "agent 01", "agent 02" … pop in near a piece,
    fly over and type it letter by letter. A long paragraph is split into runs of 32–56
    letters, so several agents type it at once; big headings use shorter runs. Blocks are wiped
    in by an agent dragging from corner to corner. Highlights (`data-mark`, two-colour
    `HlLink`s) stretch open only after their words are typed. Each agent then shrinks away
    (label, then arrow). The original text nodes are put back afterwards, so React's DOM is
    untouched.
  - **One guided notes demo** (`ui/notes.ts`, `data-notes-demo="RAG"` in block (1)). Once, a
    plain black cursor selects "RAG" letter by letter, a black Explain pill appears, the cursor
    clicks it, and Note 01 opens with the hint "Select any text to try it." It stops the moment
    the visitor touches the page.
  - **Select any text → Explain.** A note is a card in a highlighter colour: "NOTE 01 · “words”",
    − to fold, × or Escape to close, drag (or arrow keys) to move, a "Writing" moment, then the
    text types in, a black "Read more → <write-up title>", and a footer with "From: …" and
    Copy. The selected words stay highlighted in the note's colour (CSS Highlight API). Notes
    come from `data/notes.ts`: terms matched as whole words, else the section's
    `data-explain` entry. Written in advance; nothing is sent anywhere (theirs uses an LLM).
  - **Numbered blocks.** The statement's (1)(2)(3) are footnotes for three blocks below it, each
    with a two-colour link to its write-up and "See it working".
  - **Write-ups** (`data/writeups.ts`, `pages/Article.tsx`, `/notes/<slug>/`): one page per
    project, like their journal. Year / kind, big title, coloured topic tags, plain sections
    with ASCII tables, "What isn't done yet", code chip, Read next, two Read more cards, and a
    reading-progress bar. Not built by agents (theirs aren't either). `vercel.json` rewrites
    `/notes/*` to the app.
  - **FAQs.** Once the questions are typed in, a "faq agent" boxes one and opens it.
  - **Notes, like their journal** (`pages/Notes.tsx`). `/notes/` lists all 15 notes; categories
    `/notes/category/projects|explainers/` and topics `/notes/topic/<slug>/` filter it. Each list
    page has a big title, one line about it, Categories and Topics rows with counts (the current
    one inked), then the entries: year / category, title, summary, topic tags. Every tag and
    category on a card or a note page opens its list.
  - **Explainers** (`data/explainers.ts`): 10 pages for the ideas behind the projects (RAG,
    hallucination, words vs meaning search, rerankers, prompt injection, agents, drift,
    calibration, on-device AI, testing on unseen data). Each ties the idea to where it was used,
    with only real numbers, and ends with "What it doesn't solve". A note's Read more opens the
    explainer when the selected words are a general idea, and the project write-up otherwise.
  - **Live windows, used by a person** (`demo/director.ts`, `demo/kit.tsx`). Theirs is the real
    Studio app with mock data, driven by scripted scenes. Ours does the same for each project:
    a small light app (chat, eval table, video call, assistant, dashboard) and one plain pointer
    that uses it. It glides to a real button (`data-sc`), ease-out, 280–760 ms by distance, aims
    a little left of centre, presses (ripple, button darkens) and the app's own click handler
    runs. It types into a field at an uneven pace (34–57 ms a letter, longer after spaces and
    punctuation) with a drawn caret; the field is marked, not focused, so a visitor's own text
    selection is never taken. It stops to read, points without clicking, scrolls things into
    view. Tool calls sit on a rail (pulsing dot, then green / amber / red); a shimmering
    "Searching…" shows while the AI works, then the answer appears whole. A caption pill says
    each step in plain words. It pauses off screen, isn't clickable (like theirs on the home
    page), loops, and shows the final state with reduced motion. The old timed replays are in
    archive/v12-replays.
  - **Header.** Like theirs, the bar is see-through and lets clicks pass; the signature sits on
    a solid highlighter chip and Reach out is a solid chip, so text slides behind them instead
    of the signature's strokes landing on top of the text. It never hides.
- **No signature in the footer:** he asked for it to be removed.
- **Sections, all short:** hero (name, one line, chips) → statement in serif with (1)(2)(3)
  → the three numbered blocks → Work (five entries; one sticky live window beside them, `src/demo/`) → How I build
  (three ASCII diagrams) → Code (git clone chips, ASCII table of real results) → Papers →
  Write-ups → FAQs → Contact → footer.
- **Removed:** grain, marquee, act titles, [n] citations and the references list, credits,
  toolkit lists, the contact form. Keep it this lean.

---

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

## The page: a film in three acts
The whole site is dark, like the opening: near-black page `#0A0908`, warm white text,
hologram amber `#FF8A3D` and signal orange, with a fine film grain over everything. (In
Tailwind, `paper` is the dark page colour and `ink` the light text.) The card grids of the
first v10 are gone (kept in `archive/v10-cards/`); Saagnik found them generic.
- **Opening titles:** the hologram opening, then the hero and "In short".
- **Act I, AI systems:** five sections, each an AI system *shown working* in a live app window
  (`src/demo/`): a chat that answers, checks each sentence and rewrites the unsupported one;
  an evaluation log of four search methods; a sign-language call with tracked hand points; an
  agent log tricked by a hidden instruction, then blocked after the fix; a monitoring dashboard
  that catches drift, retrains and swaps models. Beside each window: a plain title, one-line
  summary, a pipeline strip that lights up in step with the replay, the real result with its
  citation, and tech chips. Windows replay while on screen and loop; the content inside is an
  example (each window's footer says so); the results are real.
  Why: Saagnik pointed at content.software: you can tell it is about AI agents *without
  reading*, because the page shows the product at work. The particle scenes (archived in
  `archive/v11-particles/`) were abstract, so nothing on the page looked like AI.
- **Content voice:** written so anyone can follow it: short everyday sentences, no unexplained
  jargon in titles and summaries, one real number per system.
- **Act II, Research:** an act card ("Two papers."), then each paper set large: an outlined
  index number, an "Accepted" / "Submitted" stamp, the title in Instrument Serif, its results
  counting up (if it has any), a short abstract, and "Watch its scene" where there is one.
- **Act III, Credits:** experience, education, other systems, more work and the toolkit, set
  as film end credits (what on the left, who or where on the right). Then the sources.
- **After the credits:** contact, "Let's make the next one.", the email in serif, the form.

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
- After the opening the canvas is hidden and stops drawing. Each scene's field draws only
  while it is on screen (2,200 points on desktop, 1,700 on phones).

## Files
| File | What it holds |
|---|---|
| `src/intro/hologram.ts` | the three.js scene, shaders and timeline |
| `src/intro/Intro.tsx` | the HUD, cinema bars and skip |
| `src/intro/name.ts` | the hero heading drawn offscreen and sampled as particle targets |
| `src/intro/faceMesh.ts`, `counts.ts` | the face mesh (made by `scripts/face-mesh.mjs`) |
| `src/intro/mark.ts`, `src/ui/Mark.tsx` | the signature: particle targets and the logo |
| `src/story/field.ts`, `shape.ts` | the particle field and the shapes it can take |
| `src/story/beats.ts` | one shape per project step |
| `src/story/Scene.tsx` | the pinned scene, act titles, count-up numbers |
| `src/sections/Hero.tsx` | the hero and "In short" |
