# Claude Memory: Portfolio Repo

A running record of the conversations between Yash and Claude about this repo: the working rules, the key decisions, progress, and open items.
**Claude:** read this at the start of every session, and update it whenever a decision is made or a milestone is reached.
**Note:** this repo is public, so never put private details (email addresses, secrets, personal documents) in this file.

---

## 1. Working rules (from Yash)

| # | Rule | Since |
|---|---|---|
| R1 | **No git operations by Claude.** No commit, push, branch, or any other git command. Yash does all git work. | 2026-12-03 |
| R2 | **GitHub settings are done by Yash.** Claude only gives step-by-step instructions (Actions permissions, Pages settings, and so on). | 2026-12-03 |
| R3 | **Only modify files inside this repo folder.** Anything outside it needs Yash's permission first. | 2026-12-03 |
| R4 | **Close any localhost server before finishing.** Any dev or preview server Claude starts for testing must be stopped, and the port checked free, before the reply ends. If a server should keep running, tell Yash the command to run it from their own terminal. | 2026-12-03 |
| R5 | **Keep this file updated** with conversations, important points and decisions. | 2026-12-03 |
| R6 | Ignore the `MyModel/` folder unless asked. It holds the avatar source files, to be discussed in phase 6. | 2026-12-02 |

## 2. Project summary
- **What:** a single-page, fully 3D portfolio called **"The Office"**, for an XR, game and web developer.
- **Stack:** Vite 8, React 19, TypeScript 6, three.js (r187), React Three Fiber 9, drei 10, zustand, GSAP, maath.
- **Hosting:** GitHub Pages, from the **public** repo `YSD98/yash`.
  - Source code is on `Main`; the built site is on `gh-pages` (pushed by a GitHub Action).
  - URL: https://ysd98.github.io/yash/ (Vite `base: '/yash/'`).
- **Budget:** free only. No paid plans or services, and no server: static only.
- **Full plan:** [portfolioDevPlan.md](portfolioDevPlan.md).

## 3. Key decisions (log)

| Date | Decision |
|---|---|
| 2026-12-02 | React + three.js + Vite; single page; static site on GitHub Pages; responsive |
| 2026-12-02 | **Phones held in portrait:** CSS-rotate the whole app 90°. Browsers can't force landscape: iOS ignores the orientation lock, and Android allows it only in full screen |
| 2026-12-02 | **3D:** React Three Fiber + drei, rather than plain three.js |
| 2026-12-02 | **Scrolling:** each scroll step is an animated transition to the next view, not scrubbing a timeline. Everything happens in one scene. All text is in 3D |
| 2026-12-02 | **Unsupported browser:** a popup saying so, plus the resume PDF |
| 2026-12-02 | **Light/dark theme:** the toggle itself is 3D, and the change animates. The environment must be easy to swap later (the world/anchor contract) |
| 2026-12-02 | **Vite confirmed** over Next.js, Astro, Parcel and Rsbuild. A blog and per-project case-study pages are future ideas, with Astro as the likely move then |
| 2026-12-02 | **Each project is its own view,** with a deep link. Project slugs are kept stable for future case-study pages |
| 2026-12-02 | **Hosting:** one public repo, with source on `Main` and the built site on `gh-pages` (free) |
| 2026-12-02 | **Full-screen button** for phones. iPhones can't do web full screen, so they get an "Add to Home Screen" hint plus a web app manifest |
| 2026-12-02 | **Interactive 2D loading screen:** particles, build log, mini terminal, and an Enter button. It handles slow networks with lite mode and retries. **The resume is never shown on the loading screen** |
| 2026-12-03 | **Theme is "The Office"**: the door opens, then desk (Hero, avatar typing, analog and digital clocks), then sofa and hologram (Projects: AR/VR, Games, Web spaces with XR controllers, a gamepad and a remote), then the wall of fame (Experience: frames, letter, 3D logo) |
| 2026-12-03 | **Order of views:** Intro → Hero → Projects → Experience → About → Contact |
| 2026-12-03 | **Clocks:** the visitor's local time only, with no IST or "Yash's time" line |
| 2026-12-03 | **Avatar:** to be discussed in phase 6 |
| 2026-12-03 | **About:** an RPG-style Q&A. Yash's avatar sits on the sofa, the camera faces it from the visitor's armchair, a speech callout appears beside the avatar, and the choices appear below. Pantry and reception ideas were rejected |
| 2026-12-03 | **Testing:** any localhost server or test browser started for testing is closed before the reply ends (rule R4) |
| 2026-12-03 | **Contact:** the avatar hands the visitor a tablet. Clicking it focuses the camera on the tablet, which shows the contact details, resume download and vCard |
| 2026-12-03 | **Accent colour: reddish peach (salmon).** Dark theme `#ff9a8b` (text on it `#3a1210`), light theme `#c8544c` (white text). The first try, `#ffb08a`, looked too orange. Defined in `src/loader/loader.css` (`--accent`), and repeated in `favicon.svg`, `particles.ts` (fallback) and `src/theme/tokens.ts` (3D and HUD colours) |
| 2026-12-03 | **Input rule (Yash):** only the mouse wheel, the ↑/↓ keys (gamepad D-pad/stick up/down too) and vertical swipes move between sections. ←/→, sideways swipes and sideways trackpad scrolls only move items (hub categories, wall frames, project-space items). Page Up/Down, Space, Home/End and LB/RB do nothing. In About, ↑/↓ walk through the questions, then on to the previous/next section past either end. Inside a project space or a focused frame, wheel and swipes step through items, and past the end returns to the overview. Nav-dot clicks still jump to a section. The hash uses `replaceState`, so browser Back leaves the site |

## 4. Progress

| Phase | Status | Notes |
|---|---|---|
| 0. Setup | ✅ Live (2026-12-03) | The spinning cube was confirmed live at ysd98.github.io/yash/ |
| 1. Shell + loader | ✅ Done locally (2026-12-03); waiting for Yash to push | Tested in headless Edge: desktop, a rotated phone, light theme, `?nowebgl`, `?slow` with the lite switch, and a blocked download with retry |
| 2. Navigation + camera | ✅ Done locally (2026-12-03); waiting for Yash to push | Greybox office and project spaces; the whole tour, dives, frame focus, tablet and About choices work with wheel, keys, touch (rotated phone too), simulated gamepad and pointer; deep links, typed hashes, reduced motion and light theme tested in headless Edge |
| 3. 3D UI kit + content | ⏳ Next | Fonts, `ui3d` primitives, real text in 3D, A11y mirror. Replaces the temporary HTML `StatusBadge` |
| 4–10 | Not started | See plan §5 |

### How phase 1 is built (for later sessions)
- **Entry point:** `index.html` loads `src/loader/main.ts`, not React. The loader:
  - checks support (`src/shell/support.ts`);
  - shows the 2D loader;
  - downloads the app's files with byte progress (`src/loader/network.ts`). The file list and sizes are written into index.html at build time by the `engineManifest` plugin in `vite.config.ts` (`<script id="engine-manifest">`);
  - then runs `import('../main')`.
- **Shell modules** in `src/shell/` (no React; they run before the app): `device` (rotation, `toLocalPoint`, `toLocalDelta`), `fullscreen`, `theme`, `quality` (lite/full), `flags`, `unsupported` (popup + resume), and `signal` (a tiny observable). `src/state/store.ts` (zustand) mirrors them, through `bindShellToStore()`.
- **Loader ↔ app link:** `src/loader/bus.ts` holds three signals:
  - `assets`: the app's loading progress, reported by `ProgressReporter` in `App.tsx`;
  - `ready`: set by `three/SceneReady.tsx` after the first frame and `compileAsync`;
  - `entered`: set when the visitor clicks Enter.
- **Rotated phones:**
  - the CSS rotation is on `#shell`, set by the `html[data-rotated]` attribute;
  - the Canvas uses `resize={{ offsetSize: true }}`, so it measures its untransformed size;
  - `three/events.ts` replaces R3F's pointer handling so taps are converted with `toLocalPoint`;
  - the loader's CSS layout uses container queries on `#shell`.
- **Render loop:** the Canvas uses `frameloop='demand'` until the visitor enters, so the loader's particle animation isn't starved.
- **3D HUD:** `three/hud/HudLayer.tsx` (drei `Hud` with an orthographic camera in CSS-pixel units) contains `FullscreenButton3D`. It appears on handhelds, or with `?debug`.
- The phase 1 test cubes (`TestScene.tsx`) were removed in phase 2.

### How phase 2 is built (for later sessions)
- **State:** `src/state/nav.ts` (`useNavStore`): `section`, `focus` (`holo` / `frame` / `tablet` / null), the highlights (`hubIndex`, `frameIndex`, `choiceIndex`), `asked`, plus `mode` (waiting → intro → tour), `busy`, `cooldownUntil` and `space` (the project space the camera is in). The initial state comes from the URL hash.
- **Input:** every source turns input into an `Action` (`src/input/navigator.ts`) and calls `dispatch()` (`src/input/actions.ts`).
  - Sources: `src/input/sources/` (wheel, touch, keyboard, gamepad), attached by `InputController.tsx` only after Enter.
  - 3D objects use `dispatchFromPointer`, which ignores the click that can follow a touch swipe.
  - `dispatch` applies the lock (busy or cooldown), lets any input skip the intro, and runs `navigate()`: a pure function that holds all the context rules.
  - `onAction()` lets listeners see every action; phase 7's HUD devices will use it.
- **Hash:** `src/input/hash.ts` (parse and format) and `useHashSync.ts` (`replaceState`, plus `hashchange` → a `route` action).
- **Camera:** `src/three/CameraRig.tsx`.
  - It plays the intro (door opens via `rigState.doorOpen`, then a Catmull-Rom path; shorter on repeat visits, stored in localStorage `office-visited`).
  - It moves the camera whenever the camera key changes. Section moves are curved and lifted (GSAP, 1.4–2 s). Focus moves are straight (0.9 s).
  - Entering or leaving a project space is a fade-cut (`rigState.fade` drives `hud/ScreenFade.tsx`): a dive flies into the icon first, and surfacing backs out of it. Reduced motion makes every move a fade-cut.
  - Input is locked during a move plus 300 ms.
  - The FOV widens on narrow screens. Idle parallax works for the mouse only.
- **World contract:** `src/three/worlds/types.ts` (`WorldDefinition`); the office layout is in `worlds/office/anchors.ts` (every coordinate lives there; phase 5 replaces them with Blender empties); `worlds/office/OfficeGreybox.tsx` is the greybox; the active world is picked in `src/config/activeWorld.ts`.
- **Project spaces:** `src/three/holoSpaces/HoloSpaces.tsx`. They sit 60 m below the office, and only the active one is mounted. Each item has its own colour, and dots show the item and slide.
- **Avatar stand-in:** `src/three/avatar/AvatarStandIn.tsx`. When the view changes it shrinks, moves and grows back; it never slides through the room.
- **HUD:** `NavDots3D` (right edge), `FocusControls3D` (◂ × ▸ while focused), `AboutChoices3D` (the choice bars), `ScreenFade`, and the full-screen button. Shared button: `hud/HudButton.tsx`.
- **Temporary:** `src/app/StatusBadge.tsx`, an HTML text readout at the top, until 3D text arrives in phase 3.
- **Placeholder content:** `src/content/projects.ts`, `experience.ts` and `about.ts`. Slugs are used in deep links.

### Testing approach (local only)
- `.tmp/` is ignored by git, Prettier and ESLint. `.tmp/cdp-test.mjs` drives **headless Edge** over the DevTools protocol (Edge is installed; Chrome isn't). It captures screenshots and console logs, and can simulate clicks and hover or block URLs.
  - Run: `node .tmp/cdp-test.mjs <name> <W>x<H> <url> wait-enter shot:x click-enter hover:x,y "block:*main-*.js" "eval:..."`.
  - Phase 2 added these actions (use `?debug` in the URL): `key:ArrowRight`, `wheel:120`, `swipe:x1,y1,x2,y2`, `tap:x,y` (touch), `pad:connect` then `pad:<button>` or `pad:axis,x,y` (a fake gamepad), `idle` (wait until the camera stops and the lock ends), and `state:<label>` (print the tour state).
  - Headless Edge renders in software at a few frames per second. Simulated gamepad presses must last more than about 300 ms, or a poll can miss them.
  - It needs `npx vite preview --port 4173` running.
- **Edge leaves helper processes behind.** After a test batch, kill any `msedge.exe` whose command line contains `ysd98\yash\.tmp\edge-`. Then stop the preview server (port 4173) and check that no port is left listening (rule R4).

## 5. Open items / waiting on Yash
- [x] Push phase 0 and complete the GitHub setup steps. Done: the cube is live.
- [ ] Push phases 1 and 2, then test on a real phone (Android and iPhone): the rotation, full screen, the "Add to Home Screen" hint, swipes and taps. Also try a real gamepad on desktop.
- [ ] Later (phase 9): PNG app icons (192 px, 512 px, and an apple-touch-icon). The manifest has only the SVG icon for now, so iOS uses a screenshot for its Home Screen icon.
- [ ] Add `public/resume.pdf` when ready. Until then the popup says "available soon", and the legacy fallback's resume link leads to the 404 page.
- [ ] Content, by phase (plan §6.6):
  - phase 7: project videos and screenshots;
  - phase 8: experience details and SVG logos, dialogue questions and answers, contact links;
  - phase 10: `resume.pdf`.
- [ ] Before phase 5: decide who builds the office in 3D. Either Yash models it in Blender, or Claude assembles it from free CC0 models. (The accent colour is settled: reddish peach.)
- [ ] Phase 6: discuss the avatar model, and get a free Adobe account for Mixamo.

## 6. Session log

### Session 1: 2026-12-02 → 2026-12-03
- Wrote the development plan in `portfolioDevPlan.md` and refined it over many rounds (see the decisions log).
- Answered questions about Vite versus the alternatives, and about using one repo versus two for private source with a public site. The answer for that was: GitHub privacy applies to the whole repo, and a private repo needs Pro for Pages, so everything stays public in one repo.
- **Phase 0 built:**
  - `package.json`, `vite.config.ts`: the `/yash/` base, plus a plugin that writes `404.html` and `.nojekyll`.
  - TypeScript configs, ESLint, Prettier, `.editorconfig`.
  - `.nvmrc` set to 24 for CI. Yash's local Node is v26.
  - `.gitignore`, which also ignores `MyModel/`.
  - `.github/workflows/deploy.yml`: checkout@v7, setup-node@v7, peaceiris/actions-gh-pages@v4; lints, builds and publishes to `gh-pages`.
  - The spinning-cube test page in `src/three/Experience.tsx`, and an updated README.
- Yash set the working rules R1–R5.
- Created this file.

### Session 1 (continued): 2026-12-03, phase 1
- Yash confirmed the phase 0 cube is live on GitHub Pages.
- **Phase 1 built:**
  - shell modules;
  - the support check, plus the unsupported popup with the resume (it checks whether `resume.pdf` exists first);
  - an HTML fallback for very old browsers (`nomodule` and an early error handler in index.html);
  - the CSS rotation for phones held in portrait, with tap remapping;
  - full-screen logic, the web app manifest and the 3D full-screen button;
  - the interactive 2D loader: particle "YASH", build log, mini terminal (help, whoami, skills, projects, contact, theme, clear, and the easter eggs hire, sudo and ls), the Enter button, and handling of slow connections, stalls and failures (lite mode, retries);
  - an error boundary and a handler for WebGL context loss;
  - debug flags.
- **Sizes:** the loader is about 11 KB gzipped (JS + CSS); the 3D app chunk is about 317 KB gzipped.
- **Fixes found while testing:**
  - The particles didn't form the name because the 3D scene was rendering behind the loader. Fixed with `frameloop='demand'` until the visitor enters.
  - The terminal overlapped the Enter button on landscape phones. Fixed with a two-column layout for short screens.
  - `?slow` was unrealistic. It now releases data in 8 KB slices at 15 KB/s.
- Gave Yash the list of terminal commands (dev, build, preview, lint, format, typecheck, deploy, debug flags).
- **Accent colour:** changed from teal to peach (`#ffb08a`). Yash found that too orange, so it became a reddish peach: `#ff9a8b` dark, `#c8544c` light. Checked both themes on the loader in headless Edge.
- Removed `server.open` from `vite.config.ts`. Yash opens the dev URL by hand; don't make the dev server open a browser tab.

### Session 1 (continued): 2026-12-03, phase 2
- **Phase 2 built:**
  - the navigation store, a pure navigator, and the input sources (wheel, touch, keyboard, gamepad, pointer);
  - hash deep links;
  - the GSAP camera rig with the door intro, curved moves, dive and surface fade-cuts, and reduced-motion cross-fades;
  - the greybox office and three greybox project spaces;
  - the avatar stand-in;
  - the HUD nav dots, focus controls and About choice bars;
  - the world contract (`WorldDefinition`), with every office coordinate in one file.
- **Tested in headless Edge:**
  - desktop with the keyboard, wheel and clicks;
  - a simulated gamepad;
  - a rotated phone with taps and swipes;
  - a deep link into a project space;
  - a hash typed into the address bar;
  - reduced motion and the light theme.
- **Fixes found while testing:**
  - The Contact avatar was too close to the camera.
  - The Experience avatar was out of frame.
  - Item dots were hidden under the HUD buttons.
  - The stand-in slid through the camera; it now shrinks, moves and grows back.
- **Sizes:** the app chunk is about 356 KB gzipped (+39 KB, mostly GSAP); the loader is about 11 KB.
- **Input change (Yash):** only the wheel, ↑/↓ and vertical swipes move between sections. Sideways input moves items only. Page Up/Down, Space, Home/End and LB/RB were removed. About's ↑/↓ walk through the questions, then on to the next or previous section. Retested keyboard, gamepad, wheel and rotated-phone swipes in headless Edge.
