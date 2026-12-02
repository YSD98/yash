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
| 2026-12-03 | **Contact:** the avatar hands the visitor a tablet. Clicking it focuses the camera on the tablet, which shows the contact details, resume download and vCard |

## 4. Progress

| Phase | Status | Notes |
|---|---|---|
| 0. Setup | ✅ Done locally (2026-12-03); waiting for Yash to push and set up GitHub | Lint, type-check and build pass; preview checked at `/yash/`. Waiting for Yash to push, set Actions to read/write, and set Pages to `gh-pages` |
| 1. Shell + loader | ⏳ Next | Support check, resume popup, OrientationShell, full screen, interactive loader |
| 2–10 | Not started | See plan §5 |

## 5. Open items / waiting on Yash
- [ ] Push phase 0 and complete the GitHub setup steps (Actions permissions, Pages source `gh-pages`), then confirm the cube is live.
- [ ] Content, by phase (plan §6.6):
  - phase 7: project videos and screenshots;
  - phase 8: experience details and SVG logos, dialogue questions and answers, contact links;
  - phase 10: `resume.pdf`.
- [ ] Before phase 5: decide who builds the office in 3D. Either Yash models it in Blender, or Claude assembles it from free CC0 models. Also choose an accent colour (a default is fine).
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
