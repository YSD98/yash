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
| R7 | **Yash makes every decision.** When a choice is open, Claude lists the options (in plain text) and waits for an explicit answer before implementing anything. No acting on Claude's own recommendation, even in auto mode or after "continue". | 2026-12-26 |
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
| 2026-12-26 | **Fonts (phase 3):** Inter (body), Space Grotesk Bold (display + extruded name), Libre Baskerville (letters), Caveat (signatures), all OFL. Fontsource ships WOFF2 only and troika can't read it, so `npm run fonts` (`scripts/build-fonts.mjs`) converts them once to WOFF and builds the Text3D typeface JSON; the output is committed in `src/assets/fonts/`. Text may only use characters these fonts cover (Latin plus · – — ’ “ ” • …); arrows and ticks are drawn as meshes, otherwise troika fetches fallback fonts from a CDN |
| 2026-12-26 | **Readable everywhere (phase 3):** labels pinned to room objects, the hero tagline, About's callout and choices, focus controls and the contact app are 3D text in the HUD (fixed CSS-pixel sizes per device class). Text in the room stays world-sized, and the camera frames it to fit the screen shape. Text in the project spaces is sized from pixels: HUD body size ÷ pixels per metre of the space's framing |
| 2026-12-26 | **Theme blend (phase 4), "FLIP" style:** record every material, light, text colour and the background just before React renders the new theme, render once, record again, then tween old → new for 0.8 s in the frame loop. No per-frame React renders, and any component (or future world) that renders per-theme props blends for free. Rules for themed objects: no theme values in `args` (rebuilt objects pop), and the same objects in both themes |
| 2026-12-26 | **Theme toggles:** a 3D sun/moon coin in the HUD's top-right corner (beside full screen on phones), the desk lamp in the hero view, the light switch by the door, the T key, and a button in the text version. Toggling is not navigation, so it works during camera moves. With no saved choice the site follows the system setting live |
| 2026-12-26 | **Phase 5, who builds the office (Yash):** first "use the mix" (free web assets + code). After seeing the asset research (KayKit, Kenney, Quaternius, Zsky, Poly Haven), Yash chose **"the code option": the whole office built in code with three.js**, to be replaced with other assets later. Nothing was downloaded |
| 2026-12-26 | **Phone labels (Yash):** the hub and wall-of-fame labels overlapped on phones. Yash chose **compact labels on phones**: the title only, with the detail line on the selected or hovered label, drawn above its neighbours. Labels also wait until the camera stops moving (all devices). Rejected: spreading the icons apart, and labels that push each other apart |
| 2026-12-26 | **A11y mirror:** the whole portfolio as hidden semantic HTML, from the same content files. Keyboard users who press Tab see it as a text version; Esc returns to the 3D tour. A live region announces where the visitor is |

## 4. Progress

| Phase | Status | Notes |
|---|---|---|
| 0. Setup | ✅ Live (2026-12-03) | The spinning cube was confirmed live at ysd98.github.io/yash/ |
| 1. Shell + loader | ✅ Done; Yash committed it on `Main` (seen 2026-12-25); live deploy not yet confirmed | Tested in headless Edge: desktop, a rotated phone, light theme, `?nowebgl`, `?slow` with the lite switch, and a blocked download with retry |
| 2. Navigation + camera | ✅ Done; Yash committed it on `Main` as 708f46d (seen 2026-12-25); live deploy not yet confirmed | Greybox office and project spaces; the whole tour, dives, frame focus, tablet and About choices work with wheel, keys, touch (rotated phone too), simulated gamepad and pointer; deep links, typed hashes, reduced motion and light theme tested in headless Edge |
| 3. 3D UI kit + content | ✅ Done (2026-12-26) | Fonts, `ui3d` kit, all content in 3D, HUD labels, contact app, A11y mirror; StatusBadge removed. Checked in headless Edge on phone (rotated 390×844), tablet portrait 820×1180, tablet/laptop landscape 1180×820 and 1100×700, desktop 1440×900, and the light theme |
| 4. Theme system | ✅ Done (2026-12-26), not yet committed | Office and project-space presets, FLIP blend, HUD coin toggle, desk lamp and switch, T key, text-version button, persistence, live system theme. Tested in headless Edge (desktop, rotated phone, mid-move and rapid double toggles) |
| 5. Office world | ✅ Built (2026-12-26), not yet committed | The whole office in code; checked in headless Edge (see the phase 5 notes below) |
| 6–10 | Not started | See plan §5 |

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
- **HUD:** `NavDots3D` (right edge), `ScreenFade`, and the full-screen button. Shared button: `hud/HudButton.tsx`. (Phase 3 replaced `FocusControls3D` and `AboutChoices3D` with `FocusHud` and `AboutHud`, and removed the temporary `StatusBadge`.)
- **Placeholder content:** `src/content/projects.ts`, `experience.ts` and `about.ts`. Slugs are used in deep links.

### How phase 3 is built (for later sessions)
- **Fonts:** `src/theme/fonts.ts` (`fonts` by role, `displayTypeface`, `UNSUPPORTED_CHARS`, which TextBlock warns about in dev). `three/FontPreload.tsx` loads every font inside the scene's Suspense, so text never pops in later.
- **`src/three/ui3d/` kit** (import from `ui3d/index.ts`):
  - `theme.ts`: `useTokens()`, `useHudMetrics()` (HUD px sizes per device class), `useWorldTextScale()`.
  - `TextBlock` (drei Text, top-left anchored by default, reports its size through `onSize`), `Heading3D` (extruded Text3D), `Panel`, `Card3D`, `Tag`, `Button3D`, `icons` (Triangle, Check, Chevron), `Letter`, `ExtrudedLogo` (SVG → extruded meshes), `VideoScreen` / `CurvedScreen` with `useMediaTexture` (placeholder canvas → poster → video only when active and not lite), `ScreenAnchor` (pins HUD content to a world point).
  - **Layout:** `Stack` / `Row` place children from their measured sizes and stay hidden until all are measured. **Any wrapper used inside a Stack or Row must forward `onSize`**, or the Stack never shows (this bit us once). `maxHeight` scales overflowing content down to fit.
  - See-through pills on see-through cards need a higher group `renderOrder` (see `Tag.tsx`), or transparent sorting hides them on angled cards.
- **Sections:** `src/three/sections/` (HeroContent sign, ExperienceContent letters + floating logos + supporting-frame captions, ContactContent tablet screen), placed at `anchors.ts` content anchors.
- **HUD:** `HeroHud`, `SceneLabels` (hub and wall nameplates, hints), `AboutHud` (speech callout + choice list), `FocusHud` (back, counter, ◂ ▸), `ContactApp` (tablet app; its buttons are registered in `input/tabletButtons.ts` so keys and gamepad can move through them), `IntroHint`.
- **Camera fitting** (`CameraRig.tsx` `poseFor`): project spaces frame `holoFitBox` (`holoSpaces/layout.ts`, which also holds `FIT_PAD_X/Y` and `pixelsPerMetre`); a focused frame fits the frame plus logo (tighter and a little low on handhelds, to clear the counter); section anchors with `fit` slide along the line of sight (0.6–1.6× the authored distance). Resizing re-frames the view in place.
- **AR/VR layout:** side by side when aspect ≥ 1.25, stacked below that (the card hangs from its top edge).
- **Content:** `src/content/` (profile, projects, experience, about, wallOfFame, contact); placeholder logos in `public/logos/`. Nav state gained `answer` and `tabletIndex`.
- **A11y:** `src/app/A11yMirror.tsx` + `describeLocation.ts`. The loader focuses `#root` when the visitor enters, so the first Tab lands in the text version.

### How phase 4 is built (for later sessions)
- **Persistence and start value** were already in place from phase 1: `src/shell/theme.ts` (`setTheme`, `toggleTheme`, localStorage `office-theme`) and the inline script in index.html. Phase 4 added `followSystemTheme()` (called by the loader): with no saved choice, a system light/dark change applies live, unsaved.
- **Presets:** `src/theme/tokens.ts` (UI colours), `worlds/office/themes.ts` (`officeThemes`: palette, hemisphere, key, ceiling, porch, lamp, glow levels), `holoSpaces/themes.ts` (`holoThemes`). `worlds/office/palette.ts` now only holds `ITEM_COLORS`.
- **Blend:** `src/three/theme/blendEngine.ts` (no React) and `ThemeBlend.tsx`: `ThemeBlendDriver` in the main scene (captures on the theme signal, starts in a layout effect after the commit, steps in `useFrame`), and `ThemeBlendScope` inside the HUD. Text is blended through the troika mesh's `color` (detected by `material.isTroikaTextMaterial`); its own value is handed back at the end. A toggle mid-blend just starts from the in-between values. Before the visitor enters, the theme simply switches.
- **Named `blendEngine.ts`, not `themeBlend.ts`:** Windows file names ignore case, and `themeBlend.ts` next to `ThemeBlend.tsx` broke TypeScript.
- **Toggles:** `hud/ThemeToggle3D.tsx` (coin flip, hover label "Switch to …"); corner placement shared with the full-screen button through `cornerButtonPosition()` in `hud/hudLayout.ts`. In the office: `DeskLamp` and `LightSwitch` in `OfficeGreybox.tsx` (`ThemeToggleArea` hit box). Keyboard T in `input/sources/keyboard.ts`. Text-version button in `A11yMirror.tsx`.

### How phase 5 is built (for later sessions)
- **No model files:** everything is three.js geometry made in code. `worlds/office/OfficeWorld.tsx` is the world component (`index.ts` points at it). `OfficeGreybox.tsx` was deleted (it is in git history).
- **Static scenery:** `scenery.ts` builds the room, corridor and furniture with `kit/builder.ts`.
  - The builder has a transform stack (`at()`) and shapes such as box, rounded box, cylinder, sphere, torus and plane.
  - It merges everything into **one geometry per material role**, with box-projected world UVs for tiled textures.
  - `StaticOffice.tsx` gives each role its themed material, which adds up to about 20 draw calls for the whole static office.
  - The `tinted` role uses vertex colours (books, pots, decor).
- **Overlays:** `shadow` (soft contact shadows), `edge` (shading along the floor and ceiling edges), `wash` (picture-light pools, opacity from `glow.picture`) and `halo` (glow behind the sign).
- **Placements:** furniture positions shared by the scenery and the parts are in `props.ts` (windows, desk, monitors, clocks, plants, coat rack, switch). `anchors.ts` gained `avatarPaths` (walking routes, keyed "from>to"; used from phase 6).
- **Moving and clickable parts** are in `parts/`:
  - `CityView`: sky, haze, two skyline cards with lit-window masks, clouds, stars and roof beacons, all theme-tinted alpha maps.
  - `Door`: frosted glass, the name decal and the light spill.
  - `Desk`: canvas monitor screens, which redraw at about 10 fps only in the hero view or the intro, plus the lamp and the nameplate.
  - `Clocks`: the analog clock driven by `new Date()`, and the digital clock (`kit/clockFace.ts`: seven-segment digits drawn in code, with the date in the system font so any locale's script works; `Intl` with Latin digits; redrawn twice a second).
  - `Plants` (generated leaves that sway).
  - `Lounge`: projector puck, hub icons and ceiling fan.
  - `WallOfFame`: frame mouldings, focus and hover.
  - `Entrance`: light switch and tablet.
- **Textures:** all are drawn on canvases in `kit/textures.ts` (floor planks, wood, plaster, fabric, rug and masks). They are near-white greyscale so that the themed colour tints them and the blend still works.
- **Themes:** `themes.ts` gained `city`, `spill`, `glow.fixture/picture/led` and palette roles (trim, woodDark, signPanel, fabricAlt, rug). The sign panel is pale by day so the dark sign title reads.
- **Blend engine:** `blendEngine.ts` now skips meshes with `userData.noBlend`. The door spill uses it because it sets its own opacity every frame.
- **Sizes:** the app chunk is about 436 KB gzipped (+13 KB). The city's lit-window canvases are 2048×512, the largest textures, at about 4 MB of GPU memory each.

### Testing approach (local only)
- `.tmp/` is ignored by git, Prettier and ESLint. `.tmp/cdp-test.mjs` drives **headless Edge** over the DevTools protocol (Edge is installed; Chrome isn't). It captures screenshots and console logs, and can simulate clicks and hover or block URLs.
  - Run: `node .tmp/cdp-test.mjs <name> <W>x<H> <url> wait-enter shot:x click-enter hover:x,y "block:*main-*.js" "eval:..."`.
  - Phase 2 added these actions (use `?debug` in the URL): `key:ArrowRight`, `wheel:120`, `swipe:x1,y1,x2,y2`, `tap:x,y` (touch), `pad:connect` then `pad:<button>` or `pad:axis,x,y` (a fake gamepad), `idle` (wait until the camera stops and the lock ends), and `state:<label>` (print the tour state).
  - Headless Edge renders in software at a few frames per second. Simulated gamepad presses must last more than about 300 ms, or a poll can miss them.
  - It needs `npx vite preview --port 4173` running.
  - Phase 3 notes: `key:Tab` works now (it was missing from the key map). On a rotated phone (`390x844` with `?handheld`), a physical left→right swipe such as `swipe:100,400,300,400` is "next section"; a physical vertical swipe is sideways in the app. Text fades in a moment after the camera settles, so use `idle` (with `?debug`) plus a short sleep before screenshots. Light theme: `"eval:localStorage.setItem('office-theme','light')" "eval:location.reload()" sleep:1000 wait-enter`.
  - Phase 4 notes: `click:` waits 400 ms and screenshots are slow, so a 0.8 s blend is over before a shot. To see one mid-way, set `BLEND_SECONDS` to 4 temporarily and use `key:t`. `key:Enter` doesn't activate HTML buttons in the harness (no character event); use `key:Space`. On a rotated phone the app's top-right corner is the physical bottom-right: the theme coin is at `tap:350,750` with `?debug` (full screen at 350,800).
- **Edge leaves helper processes behind.** After a test batch, kill any `msedge.exe` whose command line contains `ysd98\yash\.tmp\edge-`. Then stop the preview server (port 4173) and check that no port is left listening (rule R4).

## 5. Open items / waiting on Yash
- [x] Push phase 0 and complete the GitHub setup steps. Done: the cube is live.
- [ ] Commit and push phase 3 (phases 1 and 2 are committed), check the live deploy, then test on a real phone (Android and iPhone): the rotation, full screen, the "Add to Home Screen" hint, swipes and taps. Also try a real gamepad on desktop.
- [ ] Later (phase 9): PNG app icons (192 px, 512 px, and an apple-touch-icon). The manifest has only the SVG icon for now, so iOS uses a screenshot for its Home Screen icon.
- [ ] Add `public/resume.pdf` when ready. Until then the popup says "available soon", and the legacy fallback's resume link leads to the 404 page.
- [ ] Content, by phase (plan §6.6):
  - phase 7: project videos and screenshots;
  - phase 8: experience details and SVG logos, dialogue questions and answers, contact links;
  - phase 10: `resume.pdf`.
- [x] Who builds the office: Yash chose the code-built office (three.js), to be replaced with other assets later.
- [ ] Commit and push phases 4 and 5.
- [ ] Phase 6: discuss the avatar model, and get a free Adobe account for Mixamo.
- [ ] Phase 3 known limitations, for later phases:
  - On the smallest phones the focused letter's body text is about 12 px, and AR/VR highlights about 11–12 px. Long real content shrinks to fit (Stack `maxHeight`), so keep letters and highlights short.
  - The video pipeline is untested with real files (phase 7, when media arrives).
  - QR code, vCard, typewriter effect and the tablet handover animation: phase 8. Hover caption cards for the supporting frames: phase 8.
  - The wall nameplates partly cover the lower supporting frames in the overview; revisit when phase 5 lays out the real wall.
  - No 3D focus ring for Tab in the scene; keyboard users get the text version instead.
- [ ] Phase 4 follow-ups:
  - Window views and picture lights: done in phase 5. **Still open:** the light switch is by the door as the plan says, but no view faces it (it is behind the Contact camera). Waiting for Yash to decide where it goes.
  - Bloom in dark mode (needs @react-three/postprocessing): with the performance work in phase 9.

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

### Session 2: 2026-12-25 → 2026-12-26, phase 3
- Answered a Windhawk taskbar question (unrelated to the repo; nothing changed).
- Status check: phases 1 and 2 seen committed on `Main` (708f46d).
- **Phase 3 built:** font conversion script and fonts; the `ui3d` kit; section content (hero sign, experience letters with floating logos, wall-of-fame captions, tablet screen); HUD labels, hero tagline, About callout and choices, focus controls, contact app with keyboard/gamepad buttons; camera fitting per screen shape; the A11y mirror and live region; real placeholder content files; StatusBadge, FocusControls3D and AboutChoices3D removed.
- **Fixes found while testing:**
  - The AR/VR card never appeared: `LinkButtons` didn't forward `onSize`.
  - Logo overlapped the next frame; the paper looked dull in the dark theme (Panel `glow`); the avatar blocked the focused letter (it now hides).
  - Phone: wall nameplates overlapped (role and years now on two lines); letter text too small (tighter handheld frame fit, bigger body text); Web/Games text about 7 px (holo text now sized from pixels per metre).
  - Tablet portrait: the AR/VR card overlapped the video (now hangs from its top).
  - Tag pills vanished on angled cards (transparent sorting; fixed with renderOrder).
  - Tab did nothing after entering (focus was lost with the removed Enter button; the loader now focuses `#root`).
- **Sizes:** app chunk about 420 KB gzipped (fonts are separate files, about 200 KB total).
- tsc, ESLint, Prettier and the build all pass. The preview server was stopped and port 4173 checked free.

### Session 2 (continued): 2026-12-26, phase 4
- **Phase 4 built:** office and project-space day/night presets; the FLIP theme blend; the 3D sun/moon coin toggle in the HUD; a clickable desk lamp (lit at night) and light switch; the T key; a theme button in the text version; live system theme when nothing is saved. The hemisphere light and the hologram grid no longer take theme values through `args`.
- **Tested in headless Edge:** hover label and cursor, coin and lamp clicks, T key, persistence across reload, mid-blend frames (with a 4 s blend), project space and wall of fame in both themes, a rotated phone tap, the text-version button, a rapid double toggle and a toggle during a camera move.
- **Found while testing:** `themeBlend.ts` and `ThemeBlend.tsx` clashed (Windows ignores case), so the engine became `blendEngine.ts`. The harness was missing Tab support (fixed in phase 3) and doesn't activate buttons with Enter.
- **Sizes:** app chunk about 423 KB gzipped (+2 KB).
- tsc, ESLint, Prettier and the build pass. The preview server was stopped and port 4173 checked free.

### Session 2 (continued): 2026-12-26, phase 5
- I asked who should build the office (Blender isn't installed). The question dialog was dismissed, and after "continue where you left" **I went ahead with my own recommendation without an answer**. Yash called this unacceptable, and rule **R7** was added: Yash makes every decision; ask in plain text and wait.
- Yash then asked for a mix of free web assets and code. I researched the free packs and presented them without downloading anything. Yash chose **"the code option"**: the whole office in three.js code, to be replaced later.
- **Phase 5 built:**
  - room, windows and the day/night city view;
  - corridor, glass door with the decal, and the light spill;
  - desk with live monitors, lamp, nameplate, mug, keyboard and mouse;
  - the sign panel and halo;
  - analog and digital clocks showing the visitor's local time;
  - credenza, sofa, armchair, coffee table, rug and side table;
  - wall-of-fame mouldings, picture lights and pools of light;
  - coat rack and mat; bookshelf with books; file cabinets;
  - six swaying plants, a ceiling fan, ceiling light panels, and soft shadows and edge shading;
  - avatar walking routes (data).
  All existing interactions were kept.
- **Tested in headless Edge:**
  - every tour view on desktop (1440×900) in dark and light, the intro through the door, and a toggle on the wall of fame;
  - rotated phone (hero, projects, experience) and tablet portrait (hero, projects, about);
  - lamp click, hub dive, frame focus and taking the tablet.
- **Fixes found while testing:**
  - the lit city windows were too chunky (now a finer 2048×512 mask);
  - the picture-light pools merged into one band (now narrower);
  - the sofa plant sat behind the hologram icons (it moved to the right of the sofa, and the side table to the left);
  - the side table filled the tablet hero shot;
  - the sign title was unreadable on dark wood by day (the panel is now pale by day).
- tsc, ESLint, Prettier and the build pass. The preview server was stopped, port 4173 was checked free, and no test Edge processes were left.
- **Phone labels:** compact labels on phones and hidden while the camera moves (`hud/SceneLabels.tsx`). Checked at 852×393 and a rotated 360×740: the wall labels are clear now; the hub labels still touch on the smallest phones (question open with Yash).
