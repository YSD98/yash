# Portfolio Development Plan: "The Office", a 3D Single-Page Portfolio

> Status: planning · Owner: Yash · Last updated: 2026-12-03
> Live URL (planned): https://ysd98.github.io/yash/

## 1. Goals and constraints

| # | Requirement | Decision |
|---|---|---|
| 1 | Single-page, responsive website | One route, one `<Canvas>`, layouts tuned for each device class |
| 2 | Static only, with no server or live services | Vite static build, deployed to GitHub Pages through GitHub Actions |
| 3 | Fully 3D, including the text | All content is rendered in the 3D scene with SDF text and extruded headings |
| 4 | Desktop, laptop and tablet open normally | Standard layout; tablet portrait gets its own camera framing |
| 5 | Phones always show landscape | In portrait the whole app is CSS-rotated 90°, plus a full-screen button. A screen-width check decides which devices count as handhelds |
| 6 | Scroll moves to the next view | Each scroll step triggers an animated transition to the next view. Scrolling does not scrub a timeline |
| 7 | One scene, where camera and objects move | One persistent scene: the office, plus three "hologram spaces" kept inside the same scene |
| 8 | Theme | **"The Office"**: Yash's office, where Yash's own 3D avatar guides the visitor around |
| 9 | Views | Intro (door), Hero (desk), Projects (sofa + hologram → AR/VR, Games, Web spaces), Experience (wall of fame), About (RPG-style Q&A on the sofa), Contact (tablet handover at the door) |
| 10 | Unsupported browser | Show a popup saying the browser is not supported, and show the resume PDF instead |
| 11 | Light and dark theme | A 3D toggle in a fixed 3D overlay, plus the office light switch. The change animates |
| 12 | Animated, interactive objects | The avatar walks and acts between views, plus intro and exit animations, idle loops, and hover and click interactions |
| 13 | Environment easy to replace later | The "world" is a plug-in module tied to the content only through named anchors (section 4.3) |

## 2. Tech stack

| Concern | Choice | Why |
|---|---|---|
| Build | **Vite** with the `react-ts` template | Fast development, static output, simple `base` setting for GitHub Pages |
| UI | **React 19 + TypeScript** | Typed content and world configs make swapping themes and content safe |
| 3D | **three.js**, **@react-three/fiber**, **@react-three/drei** | Declarative scene; drei provides `Text`, `Text3D`, `useGLTF`, `useAnimations`, `useVideoTexture`, `Hud`, `PerformanceMonitor` and `AdaptiveDpr` |
| State | **zustand** | Shared store for the current section, focus mode, theme, transition lock and device mode, readable inside and outside the Canvas |
| Animation | **GSAP** for timelines, plus `maath/easing` for per-frame damping | GSAP handles the camera, the avatar's paths and object choreography, and can be interrupted. maath handles smooth parallax and hover |
| Post-processing (optional) | **@react-three/postprocessing** | Bloom for the hologram, screens and night lights; switched off on low-end devices |
| Asset pipeline | **gltf-transform** CLI (Draco or Meshopt, KTX2), **Blender**, **Mixamo** (avatar animations) | Small GLBs that load quickly on Pages |
| Lint and format | ESLint + Prettier | Consistent code |
| Deploy | GitHub Actions → `gh-pages` branch (one public repo) | Free; every push to `Main` builds and publishes to `gh-pages` |

Vite config: `base: '/yash/'`. If the repo is later renamed to `ysd98.github.io` or a custom domain is added, change `base` to `'/'`.

**Decision: Vite (confirmed).** The site is one page with a single 3D canvas and runs entirely in the browser, which is what Vite is made for. Other options were considered:
- **Next.js:** its server rendering is no use here, because three.js only runs in the browser.
- **Create React App:** deprecated.
- **Parcel and Rsbuild:** fewer React Three Fiber and three.js examples to learn from.
- **Astro:** the strongest alternative. Revisit it when the blog and project case-study pages are added (section 9).

## 3. The experience: a tour of "The Office"

The visitor arrives at Yash's office door. The door opens, and Yash's 3D avatar shows the visitor around: the work desk, the lounge sofa where projects are shown as holograms, the wall of fame, and a sit-down chat on the sofa. On the way out, the avatar hands the visitor a tablet with Yash's contact details.

**Order of views** (set in `config/sections.ts`; reordering is a one-line change):

```
Loader → Intro (door opens) → 1 Hero (desk) → 2 Projects (sofa + hologram)
       → 3 Experience (wall of fame) → 4 About (sofa, Q&A) → 5 Contact (tablet handover by the door)
```

The route goes around the room and ends back at the entrance, so the tour closes neatly where it started.

All copy lives in `src/content/*.ts`. Content is never hard-coded inside 3D components. Role line: **"XR, Game & Web Developer"**.

### 3.0 Intro: the door
- The loader's **Enter** tap starts the intro. The camera begins in a short corridor facing a frosted glass office door with a "YASH" decal.
- The door swings open with a light spill from inside, and the camera dollies in through the doorway and glides to the desk (the Hero view). It takes about 3–4 s.
- **Any input skips it**, jumping to the end of the move. Repeat visits play a shorter version.
- With a deep link (for example `#experience`), the door still opens, and the camera then flies directly to the linked view.

### 3.1 Hero: the desk
- **Avatar:** Yash's 3D model sits at the desk, typing. Now and then it plays an idle variation, such as a stretch or a sip of coffee.
- **Monitors:** two monitors show animated content: scrolling code on one, and a rotating 3D/XR preview on the other. Both use canvas or video textures.
- **Wall signage:** behind the desk, office-lobby-style brushed-metal 3D letters spell "YASH", with the title and tagline below in SDF text. There is also a small nameplate on the desk.
- **Clocks** on the back wall:
  - **Analog clock:** the hour, minute and second hands are driven by `new Date()` every frame, with a smooth sweep for the second hand.
  - **Digital clock below it:** time, day, date and year, for example `10:42:15 PM · Thursday, 3 December 2026`. It uses `Intl.DateTimeFormat` with the visitor's own locale and time zone, in a seven-segment-style font (DSEG, OFL licence) with an LED glow.
  - Both clocks show **only the visitor's own time**, read from their browser. There is no fixed time zone and no "Yash's time" line.
- An animated scroll hint (a 3D mouse or chevron).

### 3.2 Projects: sofa, hologram, and three project spaces
**Lounge view (the projects hub):**
- The avatar stands up, walks to the sofa and sits down. The camera moves to frame the sofa and the coffee table.
- A **hologram projector** on the coffee table projects three floating category icons, each with a project count and a small rotating preview:
  - **AR/VR:** a headset icon.
  - **Games:** a gamepad icon.
  - **Web:** a browser-window icon.
- The hologram uses a shader effect: fresnel glow, scanlines, a slight flicker, and additive blending.
- Hover highlights a category, and the avatar gestures toward it. Click or tap, the `1` / `2` / `3` keys, or arrow keys plus Enter all select one.
- A pulsing hint reads "Pick a category to dive in". Visitors who only scroll still see the categories and counts, and scrolling continues on to Experience.

**Dive transition:** the camera flies into the chosen hologram icon. A full-screen hologram "glitch" (scanlines and a white-out, drawn as a HUD shader quad) covers the cut to that category's space. **Back**, or Esc, reverses it.

**Shared rules for the three spaces:**
- The camera inside each space is **static**. Only the content changes.
- A **handheld device model sits near the camera.** It is drawn in a `Hud` layer, so it stays fixed in the screen corner on every device, and is scaled for each device class.
- That device **visibly reacts to every input:** sticks tilt and buttons press, whether the input came from the wheel, a swipe, the keyboard, a click on the device itself, or a **real gamepad** (Gamepad API).
- **Next and previous** move through the items. After the last item, "next" returns to the hub with the following category highlighted.
- **Select** opens the item's primary link, and **back** returns to the hub.
- There is a counter, for example "AR/VR · 2 / 4", plus a 3D "◂ Back to office" button.
- **Deep links:** `#projects/arvr/<slug>`, `#projects/games/<slug>`, `#projects/web/<slug>`.

| Space | Scene | Near the camera | Each item shows |
|---|---|---|---|
| **AR/VR** | A dark XR-style space with a glowing grid floor and soft particles, like a VR home space | **Two XR controllers** in the lower left and lower right. The left thumbstick tilts for next/previous, the right trigger is select, and the B button is back. Haptic-style pulse animation on press | Two floating panels: **left, a video** (looping, muted); **right, info** (title, summary, highlights, tech tags, links) |
| **Games** | A gaming den with neon edge lights | **A gamepad** at the lower centre. The left stick or D-pad means next/previous, A means select and B means back. The buttons light up on press | A **large curved 3D screen** (a cylinder-segment mesh) playing the game's showcase video, with the title, genre, platform and links in a strip below it |
| **Web** | A dim presentation room | **A presentation remote** at the lower right: ◂ ▸ buttons, OK and Back. Optional laser-pointer dot that follows the cursor | A **ceiling projector** with a light cone (a fake volumetric cone) shining onto a **big flat 2D screen**. Each web project is a **slide deck of screenshots**: "next" goes to the next slide, then on to the next project. Shows "Project 2/4 · Slide 3/5" |

- Each project has a stable `slug`. The same slug is used for the 3D view, the deep link, and the future case-study page (section 9). A "Read case study" button is reserved in the info area for later.
- Suggested content: 2–4 AR/VR projects, 2–3 games, and 2–4 web projects.

### 3.3 Work experience: the wall of fame
- **Overview:** a big feature wall covered in many photo frames, in a salon-style arrangement.
  - **Experience frames** are the large ones, in gold or accent-coloured frames, each with a nameplate (company · role · years) that is readable from the overview. Visitors who only scroll still see the career at a glance.
  - **Supporting frames** fill the rest of the wall so it feels full: education, certifications, awards, hackathons, conference talks, team or event photos, and a few decorative ones.
- The avatar stands beside the wall with a "presenting" gesture.
- **Clicking an experience frame focuses on it:**
  - The camera moves close to the frame, and the other frames dim slightly.
  - The frame holds Yash's **experience letter**: a styled letter on a paper mesh, with the company letterhead, role, dates, location, 3–4 highlights, and a sign-off. It is rendered as 3D text from the content data, so it stays crisp and easy to edit. A real scan can be swapped in optionally (see the privacy note in 6.7).
  - A **3D company logo** floats beside the frame. It is extruded from the company's SVG logo with three's `SVGLoader` and `ExtrudeGeometry`, in the brand colours, and rotates slowly.
  - While focused, next/previous moves to the neighbouring experience frame, and back or Esc returns to the overview.
- Supporting frames show a small caption card when hovered or tapped.
- **Deep link:** `#experience/<company-slug>`.

### 3.4 About me: "Ask me anything", an RPG-style conversation on the sofa
**The idea:** the visitor interviews Yash, like a dialogue scene in an RPG. The avatar sits on the sofa and answers whatever the visitor chooses to ask.

**Setting and camera:**
- The avatar walks back from the wall of fame to the lounge and sits on the sofa. The hologram projector is switched off.
- The camera sits in the **visitor's armchair** across the coffee table, at seated eye level, facing the avatar. This is a different angle from the Projects hub, so the same lounge looks fresh.

**The screen layout:**
```
┌──────────────────────────────────────────────┐
│                     ┌──────────────────────┐ │
│      (avatar on     │ Hey! Grab a seat.    │ │  ← speech callout beside the avatar,
│       the sofa)     │ Ask me anything. ▌   │ │    text types out word by word
│                     └──────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │ ▸ 1. Tell me about yourself             │ │  ← choice list at the bottom,
│  │   2. What are your skills?              │ │    RPG-style
│  │   3. What drives you?                   │ │
│  │   4. What do you do outside work?  ✓    │ │  ← ✓ = already asked (dimmed)
│  │   5. Thanks, that's all                 │ │
│  └─────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```
- **Speech callout:** a 3D speech-bubble panel anchored beside the avatar's head. It always faces the camera, and on handhelds it moves so it never covers the avatar's face. The text **types out** with a blinking cursor while the avatar plays a talking animation.
  - Long answers run over several pages, with a "▼" to continue.
  - Clicking, tapping, Enter or the gamepad's A button skips the typing, or turns to the next page.
- **Choice list:** a panel of 4–6 choices in the HUD layer at the bottom of the screen.
  - The highlighted choice has a "▸" marker.
  - Questions already asked are dimmed with a ✓ but can be asked again.
  - Some answers unlock **follow-up questions**, for example "Skills" → "Which is your favourite?".
- **Extra details inside answers:**
  - **Skills:** skill icons pop up in the callout, grouped into:
    - **XR:** Unity, C#, XR Interaction Toolkit, OpenXR, Meta Quest, HoloLens/MRTK, AR Foundation.
    - **Games:** Unity gameplay, physics, shaders, optimisation.
    - **Web:** React, TypeScript, three.js/R3F, Node.
    - **Tools:** Git, Blender, Figma, CI.
  - **Hobbies:** small 3D props appear on the coffee table, for example a gamepad, a camera, a book or a snow globe. Each shows a caption on hover.
  - **Each answer can name an emote** for the avatar to play: a laugh, a shrug, a "thinking" pose, or an excited gesture.
- **Starting questions** (Yash will write the final wording and answers):
  1. Tell me about yourself: bio, location, languages.
  2. What are your skills?
  3. What drives you? How did you get into XR and games?
  4. What do you do outside work?
  5. Thanks, that's all: the avatar says goodbye, and the tour moves on to Contact.
- **Optional:** a small "4/4 questions asked" counter, with a fun line when every question has been asked.
- **Input:**
  - Mouse: hover or click a choice.
  - Touch: tap a choice.
  - Keyboard: Up/Down arrows and Enter, or the number keys `1`–`5`.
  - Gamepad: D-pad and A.
  - Wheel, swipe and PageUp/PageDown still move between sections (section 4.4).
- **Data:** the questions and answers are a small dialogue tree in `src/content/about.ts`. Each node is `{ id, question, answerPages[], emote?, showSkills?, showHobbies?, followUps? }`, so the questions can change without touching any code.

### 3.5 Contact: the tablet handover
**The idea:** as the visitor is about to leave, Yash walks up and hands them a tablet with all of Yash's contact details.

**The sequence:**
1. **Arrival:** the camera moves to the entrance area beside the door, facing back into the office. The avatar stands up from the sofa, walks up to the camera, and **holds a tablet out** to the visitor. The tablet's screen glows with "Tap to view contact".
2. **Taking it:** clicking or tapping the tablet, Enter, or the gamepad's A button moves the tablet from the avatar's hand into the **visitor's hands**:
   - It animates toward the camera, then moves into the HUD layer, slightly tilted like a tablet being held, and fills about 80% of the screen (focus state `tablet`).
   - The room behind dims and softens (depth of field on desktop only).
   - The avatar steps back and **waves**.
3. **The tablet screen**, a "contact app" built from 3D UI with a slide-in animation:
   - Photo, name, title, and an availability line such as "Open to XR, game & web roles".
   - Buttons: ✉ **Email** (`mailto:` with a pre-filled subject), **LinkedIn**, **GitHub**, and others such as YouTube, ArtStation or itch.io.
   - **📄 Download resume** (`resume.pdf`) and **👤 Save contact** (a static `yash.vcf` vCard, generated at build time).
   - **On desktop:** a QR code, generated at build time, so visitors can scan the contact into their phone.
   - The tablet follows the light/dark theme.
4. **Putting it down:** Back, Esc, or tapping outside the tablet hands it back. The tablet lowers and the avatar keeps waving.
5. **Outro:** a "Back to start" button on the tablet and beside the door. The door closes and reopens, and the tour restarts at the Hero view.

- Email only; no phone number is published.
- A static site cannot host a contact form, so contact uses links only.
- **Credits:** any CC-BY asset credits go in a small "Credits" entry inside the tablet.

### 3.6 Accessibility and SEO mirror
- A visually hidden semantic HTML version of all content, generated from `src/content`, for screen readers and search engines. It includes every project, experience entry and skill, even those that sit behind dives or clicks in 3D.
- Keyboard: Tab cycles through the interactive objects in the current view, with a 3D focus ring, and Enter selects.
- Static `<meta>` description, Open Graph image (`public/og-image.png`), favicon, and a `<noscript>` link to the resume.

## 4. Architecture

### 4.1 Folder structure
```
/
├─ index.html
├─ vite.config.ts                 # base: '/yash/'
├─ public/
│  ├─ resume.pdf, yash.vcf        # resume supplied by Yash; vCard generated at build
│  ├─ og-image.png, favicon.svg, manifest.webmanifest
│  ├─ models/                     # compressed .glb: office, avatar, avatar-anims, holo spaces, HUD devices (+ -lite variants)
│  ├─ media/                      # project videos (.mp4/.webm), posters, web slides (.webp)
│  ├─ logos/                      # company logos as .svg (extruded at runtime)
│  ├─ textures/                   # .ktx2 / .webp
│  └─ fonts/                      # .woff for SDF text, .json typeface for Text3D, DSEG for the digital clock
├─ src/
│  ├─ loader/                     # interactive 2D loader (vanilla TS + Canvas 2D, no React)
│  │  ├─ main.ts                  # entry point: support check, starts the loader, dynamic-imports ../main
│  │  ├─ particles.ts, console.ts, terminal.ts, network.ts (speed/stall/lite-mode logic)
│  │  └─ bus.ts                   # progress/events shared with the 3D app
│  ├─ main.tsx, App.tsx
│  ├─ content/                    # profile, projects, experience, wallOfFame, about, contact (.ts)
│  ├─ config/
│  │  ├─ sections.ts              # order, ids, focus types
│  │  ├─ devices.ts               # breakpoints and device-class detection
│  │  └─ activeWorld.ts           # one line that picks the active world
│  ├─ state/store.ts              # zustand store
│  ├─ app/
│  │  ├─ BrowserSupportGate.tsx   # WebGL2 check + resume fallback popup
│  │  ├─ OrientationShell.tsx     # CSS-rotate wrapper for phones in portrait
│  │  └─ A11yMirror.tsx           # hidden semantic HTML
│  ├─ input/
│  │  ├─ actions.ts               # next / prev / select / back / skip
│  │  ├─ sources/                 # wheel, touch, keyboard, gamepad (Gamepad API), pointer
│  │  └─ useHashSync.ts           # deep links
│  ├─ theme/tokens.ts             # light/dark palette for 3D UI and lighting
│  ├─ three/
│  │  ├─ Experience.tsx           # <Canvas> root, Suspense, performance controls
│  │  ├─ CameraRig.tsx            # camera poses, curved paths, focus moves, parallax
│  │  ├─ avatar/                  # Avatar.tsx, choreography.ts (per-section pose/clip/path), useAvatarDirector
│  │  ├─ hud/                     # ThemeToggle3D, FullscreenButton3D, NavDots3D, DiveGlitch, devices/ (XRControllers, Gamepad, Remote)
│  │  ├─ ui3d/                    # Panel, TextBlock, Heading3D, Button3D, Card3D, Tag, VideoScreen, CurvedScreen, Letter, ExtrudedLogo
│  │  ├─ sections/                # Intro, Hero (Clocks), ProjectsHub (Hologram), Experience (WallOfFame), About (Dialogue: SpeechCallout, ChoiceList), Contact (Tablet, ContactApp)
│  │  ├─ holoSpaces/              # ArVrSpace, GamesSpace, WebSpace (lazy-loaded)
│  │  ├─ shaders/                 # hologram, dive-glitch, projector cone
│  │  ├─ animation/               # useSectionPresence, transition presets
│  │  └─ worlds/
│  │     ├─ types.ts              # WorldDefinition interface
│  │     └─ office/               # OfficeWorld.tsx, anchors.ts, themes.ts, props/
│  └─ utils/                      # webgl.ts, device.ts, pointerRemap.ts, time.ts
└─ .github/workflows/deploy.yml
```

### 4.2 Runtime flow
1. **Support check.** The loader tests for WebGL2: it creates a context, checks `WEBGL_lose_context`, and checks that the main browser features exist. If anything fails, it shows the **"Browser not supported"** popup with the embedded `resume.pdf` and a download link. Mobile browsers often cannot show PDFs inline, so on those the popup offers "Open / Download" instead. An Error Boundary around the Canvas, and a handler for `webglcontextlost`, fall back to the same popup.
2. **Orientation.** `OrientationShell` works out the device mode (section 4.5) and wraps the app.
3. **Loading.** The interactive 2D loader (section 4.9) is already on screen before React starts. It gets progress from drei `useProgress` through `loader/bus.ts`. When the visitor taps Enter, the **door intro** starts.
4. **Scene.** `Experience` mounts the office world, the avatar, the section content at the world's anchors, `CameraRig`, and the HUD. The hologram spaces are lazy-loaded: they are prefetched once the visitor reaches the Projects hub, or while the browser is idle.
5. **Input.** Input sources produce **actions**. The navigator works out what each action means in the current context (section 4.4), and the camera, avatar and content react to changes in the store.

### 4.3 Swappable world contract (the key to changing the setup later)
```ts
interface WorldDefinition {
  id: string;                              // 'office'
  Component: React.FC;                     // the environment meshes and props
  intro?: { cameraPath: Vec3[]; doorNode?: string };
  anchors: Record<SectionId, {
    camera: { position: Vec3; target: Vec3; fov?: number };
    content: { position: Vec3; rotation: Euler; scale: number };
    avatar?: { position: Vec3; rotationY: number; clip: string };   // where the avatar stands or sits, and what it does
  }>;
  avatarPaths?: Record<`${SectionId}->${SectionId}`, Vec3[]>;      // walking routes between spots
  holoSpaces?: Record<'arvr' | 'games' | 'web', { origin: Vec3; camera: CameraPose }>;
  deviceOverrides?: Partial<Record<DeviceClass, Partial<WorldDefinition['anchors']>>>;
  themes: { light: WorldTheme; dark: WorldTheme };   // lights, environment, fog, background, window view, material tints
  interactives?: { themeSwitch?: string };           // name of the object that toggles the theme
}
```
- Anchors, avatar spots and paths are authored in Blender as named empties and curves (`CAM_projects`, `TGT_projects`, `CNT_projects`, `AVT_projects`, `PATH_hero_projects`). They are read from the GLB, with `anchors.ts` as a fallback.
- Section content components only know their anchor; they know nothing about sofas or walls. A new environment means a new `worlds/<name>/` folder plus a GLB that uses the same anchor names, and a one-line change in `activeWorld.ts`.
- The 3D UI kit (`ui3d/`) takes its colours from `theme/tokens.ts`, so it fits any world.

### 4.4 Navigation, input and transitions
- The page itself never scrolls (`overflow: hidden`, fixed full-screen canvas).
- **Input sources produce abstract actions:** `next`, `prev`, `select`, `back`, `skip`, plus directions (↑ ↓ ← →).
- **Rule (decided 2026-12-03):** only the mouse wheel, the ↑/↓ keys and vertical swipes move to the next or previous section. Sideways input (←/→, sideways swipes and trackpad scrolls) only moves between items. Page Up/Down, Space and Home/End do nothing.

  | Source | Mapping |
  |---|---|
  | Mouse wheel or trackpad | Vertical: next/previous. The delta builds up until it passes a threshold, so trackpad inertia counts as one step. Sideways trackpad scrolling acts like ←/→ |
  | Touch | A swipe of at least 50 px (axis remapped when the app is rotated). Up or down: next/previous; left or right: like ←/→. A tap selects |
  | Keyboard | ↑/↓: next/previous (in About, through the questions first); ←/→: items; Enter selects; Esc or Backspace goes back; `1`–`9` pick an item |
  | **Gamepad API** | D-pad or left stick like the arrow keys, A to select, B to go back, Start to skip the intro. Works with Xbox, PlayStation and other standard-mapped pads |
  | Pointer | Clicks on 3D objects, the nav dots, and the buttons on the HUD device models |
  | URL hash | Deep links |

- **The navigator interprets each action according to context:**

  | Context | next / prev | select | back |
  |---|---|---|---|
  | Section view | Next / previous section | Hovered or focused object | n/a |
  | Projects hub | Next / previous section (←/→ move the category highlight) | Dive into the category | n/a |
  | Hologram space | Next / previous item (Web: slide, then project); past the end, back to the hub | Open the item's link | Back to the hub |
  | Wall of fame overview | Next / previous section (←/→ move the frame highlight) | Focus the frame | n/a |
  | Frame focused | Next / previous experience frame | Open the company link | Back to the overview |
  | About (dialogue) | Wheel / swipe: next / previous section. ↑/↓ and D-pad: move through the choices, then on to the previous / next section past either end | Ask the highlighted question, or skip the typing / turn the page | n/a ("Thanks, that's all" moves on) |
  | Contact (tablet held out) | Next / previous section | Take the tablet | n/a |
  | Tablet focused | n/a | The focused button on the tablet | Hand the tablet back |
  | Intro playing | Skip | Skip | n/a |

- **State:** the store holds `section`, plus `focus: null | { type: 'holo', category, index, slide } | { type: 'frame', index } | { type: 'tablet' }`, plus `dialogue: { nodeId, page, asked[] }` for the About view. The URL hash mirrors it: `#hero`, `#projects`, `#projects/web/<slug>`, `#experience/<company-slug>`, `#about`, `#contact`.
- **Lock:** input is ignored while a transition runs, plus a short cooldown (about 300 ms). The exception is skipping the intro.
- **Transition:** a GSAP timeline that:
  1. plays the leaving view's exit animation;
  2. moves the camera along a curved path that avoids furniture, over about 1.4–2 s with `power3.inOut` easing;
  3. starts the avatar's walk at the same time;
  4. plays the entering view's staggered intro.
- When the user prefers reduced motion (`prefers-reduced-motion`), transitions become short cross-fades, and the avatar appears in place without walking.
- Subtle camera parallax follows the pointer (or the device tilt) while idle, damped with maath.

### 4.5 Device detection and mobile landscape
- `isHandheld = Math.min(screen.width, screen.height) < 600 && matchMedia('(pointer: coarse)').matches`
- `isPortrait = innerHeight > innerWidth` (re-checked on `resize` and `orientationchange`)
- **Device classes:** `desktop` (≥ 1280), `laptop` (1024–1279), `tablet` (600–1023, either orientation, with its own camera framing in portrait), `handheld` (always rendered as landscape).
- **Handheld in portrait:** `OrientationShell` applies `position: fixed; width: 100dvh; height: 100dvw; transform: rotate(90deg) translateY(-100%); transform-origin: top left`. R3F measures the wrapper's untransformed size, so rendering stays correct.
  - **Pointer remap:** pass a custom `events` compute function to the `<Canvas>` that converts screen coordinates into rotated space (`x' = clientY`, `y' = innerWidth - clientX`), so raycasting and hover still hit the right objects.
  - **Swipe remap:** a physical horizontal swipe maps to vertical in content space.
  - When the user turns the phone to real landscape, the rotation is removed with no reload.
- On handhelds, the HUD device models (controllers, gamepad, remote) are drawn smaller and pushed into the corners, so they never cover the content.

### 4.5.1 Full-screen button (handhelds)
- **Where it appears:** a 3D full-screen button (an "expand" icon) in the HUD corner next to the theme toggle. It is visible on every view, **only when `isHandheld` is true and the browser supports full screen**. Once in full screen it changes to a "collapse" icon to exit.
- **How it works:**
  1. On tap, it calls `document.documentElement.requestFullscreen()`. The browser only allows this as a direct response to a tap or click.
  2. It then tries `screen.orientation.lock('landscape')`.
  3. If the lock succeeds, the CSS rotation is dropped, because the phone itself now shows the site in landscape.
  4. A `fullscreenchange` listener keeps the store (`isFullscreen`) and the icon in sync when the user leaves full screen with the Back button or a system gesture.
- **Browser support:**

  | Browser | What happens |
  |---|---|
  | Android Chrome, Samsung Internet, Firefox Android | Real full screen, and the landscape lock works |
  | iPadOS Safari | Full screen works; the orientation lock is ignored |
  | iPhone Safari | Web pages cannot enter full screen. Show the button as "Add to Home Screen for full screen" instead, with a small 3D tooltip explaining the steps |

- **Full screen on iPhone:** add a static web app manifest (`public/manifest.webmanifest`) with `"display": "fullscreen"`, `"orientation": "landscape"` and icons, plus the `apple-mobile-web-app-capable` meta tag. Opened from the Home Screen, the site then runs without browser bars. This works on GitHub Pages because the manifest is just a static file.
- **Optional first-visit hint:** on handhelds, show a short pulsing highlight on the button for the first few seconds, plus a "Tap for full screen" hint. It is shown only once, and remembered in `localStorage`.

### 4.6 Theme system (light/dark)
- `theme: 'light' | 'dark'` in the store. The user's choice is saved in `localStorage`. With no saved choice, the start value is `prefers-color-scheme`. **Optional:** use the visitor's local time instead (dark after about 19:00), which ties in with the office clocks.
- **The toggle is 3D in two places:**
  1. In the `Hud` overlay layer: a small 3D switch (a sun and moon orb) always visible in a corner of every view.
  2. In the office: clicking the light switch beside the door, or the desk lamp, does the same thing.
- **The switch animates:** over about 0.8 s, light colours and intensities, environment intensity, background, the window view (day skyline or night city), emissive strength (monitors, clock LEDs, hologram), and the `ui3d` text and panel colours all blend between `world.themes.light` and `world.themes.dark`. Material and light references are tweened directly, without re-rendering React.
- In the office: **light** is daylight through large windows with soft shadows, and the ceiling lights are off. **Dark** is night: the city lights are on outside, warm ceiling and desk lights are on, the monitors and hologram glow, and bloom is on.
- Each hologram space has its own light and dark presets.

### 4.7 Animation and interactivity framework
- `useSectionPresence(sectionId)` returns enter and exit progress so any object can animate in step with transitions.
- **Clips from the GLB** (via `useAnimations`): the door opening and closing, the ceiling fan, and a swaying plant.
- **Code-driven animation:**
  - Clocks: the hands and the digital readout.
  - Monitor textures and the hologram shader.
  - Wall of fame: the 3D logo spin.
  - About: the typewriter text, and the hobby props popping up.
  - Contact: the tablet handover path from hand to HUD, and the contact app's slide-in.
- **Hover feedback:** scale or emissive pulse, `cursor: pointer`, and a small 3D tooltip.
- **Clickable links:** a `Button3D` calls `window.open` with `rel=noopener`.

### 4.7.1 Avatar director (Yash's 3D model)
- One skinned avatar, plus a shared clip library: `Idle`, `Typing_Seated`, `Stand_Up`, `Walk`, `Sit_Down`, `Sitting_Idle`, `Point_Present`, `Sitting_Talk` (2–3 variations), `Sitting_Listen`, emotes (`Sitting_Laugh`, `Sitting_Shrug`, `Sitting_Think`), `Handover_Hold_Out`, `Hold_Out_Idle`, `Wave`, and a couple of `Idle_Variation` clips.
- **Props in the avatar's hand:** the tablet is attached to the avatar's right-hand bone during the handover, then moved into the HUD layer when the visitor takes it.
- **Optional lip movement:** if the model has viseme or jaw morph targets, the mouth moves while the callout text types out. Otherwise the talking body animation is enough.
- **The choreography table** (`avatar/choreography.ts`) gives, for each section, where the avatar stands or sits and which loop it plays, plus which transition clips to play when leaving:

  | View | Spot | Loop | Arrival |
  |---|---|---|---|
  | Hero | Desk chair | `Typing_Seated` + idle variations | (from the intro) already seated |
  | Projects hub | Sofa | `Sitting_Idle`, then `Point_Present` toward the hovered category | `Stand_Up` → `Walk` along the path → `Sit_Down` |
  | Hologram spaces | Hidden (the camera is inside the hologram) | n/a | n/a |
  | Experience | Beside the wall of fame | `Point_Present` / `Idle` | `Walk` |
  | About | Sofa (facing the visitor's armchair) | `Sitting_Listen` while choices are shown; `Sitting_Talk` + the answer's emote while answering | `Walk` → `Sit_Down` |
  | Contact | Entrance, in front of the camera | `Hold_Out_Idle` (tablet), then `Wave` → `Idle` once the visitor takes it | `Stand_Up` → `Walk` → `Handover_Hold_Out` |

- **Walking:** the avatar follows the Blender path (`PATH_<from>_<to>`) with an in-place `Walk` clip, faces the direction of travel, and crossfades between clips (about 0.3 s). The camera move and the walk start together; the avatar may arrive a moment after the camera, which reads as it walking into frame.
- **Fast skipping:** if the visitor moves on before the avatar arrives, it fades out, reappears at the newest spot and blends into that spot's loop. It never runs or teleports where the visitor can see it.
- **Looks alive:** a head look-at toward the camera or pointer when facing it, and a blink morph if the model has one.

### 4.8 Performance budgets
| Device | Triangles (on screen) | Draw calls | Textures (GPU) | DPR | Extras |
|---|---|---|---|---|---|
| Desktop/laptop | ≤ 350k | ≤ 180 | ≤ 96 MB | up to 2 | Bloom, real-time shadows |
| Tablet | ≤ 220k | ≤ 130 | ≤ 64 MB | up to 1.5 | Bloom on, soft shadows off |
| Handheld | ≤ 130k | ≤ 90 | ≤ 40 MB | 1–1.5 | No post-processing, baked shadows only |

- **Download targets:**
  - First view (corridor, office, avatar, idle clips, fonts): **≤ 6 MB**.
  - Each hologram space: **≤ 1.5 MB**, lazy-loaded.
  - Videos are streamed only when visible, and never count toward the first load.
- Only the active hologram space is mounted. Videos not on screen are paused and unloaded.
- The wall-of-fame frames use **instancing**, so many frames cost about one draw call. Frame images go in one texture atlas.
- drei `PerformanceMonitor` lowers DPR and switches effects off when the frame rate falls.
- `frameloop` stays continuous, because the avatar and the clocks are always animating. While the browser tab is hidden, rendering is paused.

### 4.9 Loading screen (interactive 2D)
**Goal:** something appears instantly and keeps the visitor busy and curious while the 3D site downloads. The loader **never** shows the resume. The resume appears only in the unsupported-browser popup (section 4.2) and on the tablet in Contact.

**How it loads first:**
- The loader is plain TypeScript with HTML, CSS and a Canvas 2D drawing. It uses no React and no three.js, and is under 20 KB gzipped, so it appears in well under a second even on slow connections.
- `index.html` contains the loader's markup and its critical CSS inline, and loads `src/loader/main.ts` as the entry script.
- The loader runs the WebGL2 support check first. If the browser is unsupported, nothing heavy is downloaded and the unsupported popup is shown directly.
- Otherwise the loader starts the 3D app with a dynamic `import('../main')`. That way, downloading the JavaScript bundle also counts toward the progress shown.
- The 3D app reports asset progress (from drei `useProgress`) back to the loader through a tiny shared module (`src/loader/bus.ts`).
- `index.html` adds `<link rel="preload">` for the main fonts, the office GLB and the avatar GLB, so those downloads start straight away.

**Interactive concept: "Clocking in"** (office-themed, matching the light/dark theme):
1. **Interactive particle name:** a few hundred 2D particles form "YASH" and the title. They scatter away from the cursor or finger and spring back, with a satisfying feel. The particles fill in more densely as loading progresses, so the name itself works as a progress bar.
2. **Live build log:** a small console that prints real loading steps, for example:

   ```
   > unlocking the office… ok
   > fetching office.glb… 62%
   > waking up Yash (avatar.glb)…
   > brewing coffee (compiling shaders)…
   ```

   It shows progress honestly, as a percentage and a bar.
3. **Mini terminal / quick facts:** the visitor can type `help`, `whoami`, `skills` or `projects` (desktop), or tap command chips (handheld), to read one-line facts about Yash while waiting. The facts come from a tiny snapshot of `src/content` generated at build time, so the loader never waits for the main bundle.
4. **Stretch goal, optional:** a tiny "squash the bug" game. Bugs crawl along the progress bar and a tap squashes them; the score is shown as "bugs fixed: 7".

**When loading finishes:**
- The particles gather into an **"Enter the office"** button. On handhelds the button also says "Enter full screen".
- The tap on Enter does three things: it requests full screen and the landscape lock (handhelds), unlocks audio if sound is added later, and starts the **door intro** (section 3.0) while the loader fades out.
- The loader stays on screen for at least about 0.8 s, so it never just flashes. Before Enter is shown, the loader waits for the fonts to be ready and for the first frame to be drawn, with its shaders already compiled (via `gl.compile`), so the intro doesn't stutter.
- If the visitor prefers reduced motion, the particles stay still and only the bar and the log animate.

**Slow or failing connections** (the loader never offers the resume; it offers a lighter version, a retry, and reassurance):

| Situation | How it's detected | What the visitor sees and can do |
|---|---|---|
| Data saver on, or a 2G/3G connection | `navigator.connection.saveData` / `effectiveType` (Chromium only) | **Lite mode is picked automatically**, with a note: "Slow connection, loading the lite version". A "Load full quality" link switches back |
| Slow download | Measured speed from progress. If the expected time left is over about 15 s | "This is taking a while…" with a **"Switch to lite mode"** button. The interactive loader keeps running |
| Download stalled | No progress for about 10 s | "Still working, your connection seems slow." Then a **"Retry"** button that restarts the failed downloads only |
| Asset failed | The download returns an error | Retry automatically up to 2 times, waiting longer between attempts. After that, "Something didn't load" with **"Retry"** and **"Try lite mode"** |
| Repeat visit | n/a | Assets come from the browser cache. An optional service worker (`vite-plugin-pwa`, static and fine on GitHub Pages) keeps them cached so later visits load almost instantly |

- **Lite mode** loads `-lite` GLBs (a simpler office, an avatar with fewer polygons) and textures at a quarter of the resolution. It sets DPR to 1 and removes bloom and real-time shadows. **Videos are replaced by poster images**, with tap-to-play. The choice is remembered in `localStorage`, and a lite/full switch can also be added to the HUD.
- Every message uses friendly, office-themed wording, while the percentage stays accurate.

### 4.10 Video and media
- **Project videos:**
  - **Length and size:** 15–30 s showcase loops, 720p (1080p allowed for the curved games screen on desktop), H.264 MP4 plus an optional WebM. Target 1–4 MB each.
  - **Playback:** `muted`, `playsinline`, `loop` and a poster image, which iOS needs for autoplay on video textures.
  - **Loading:** only when that item is on screen.
- **Full-length videos:** link out to YouTube with a "Watch full video" button. A YouTube player cannot be used as a texture inside the 3D scene.
- **Web project slides:** 3–6 screenshots per project, 1600 px wide, in WebP format.
- **GitHub limits to respect:**
  - Each file under 50 MB (100 MB is the hard limit).
  - The whole published site under 1 GB.
  - Bandwidth of about 100 GB a month (a soft limit).
  - Keep the total media around 100 MB or less.

## 5. Development phases

| Phase | Deliverable | Done when |
|---|---|---|
| **0. Setup** | Vite react-ts scaffold, dependencies, ESLint and Prettier, `base: '/yash/'`, Actions workflow, "hello cube" deployed | The live URL shows a spinning cube |
| **1. Shell + loader** | Zustand store, support check with resume popup, `OrientationShell` with pointer and swipe remap, full-screen logic + manifest, interactive 2D loader with slow-network handling | Forcing the unsupported path shows the popup. A phone in portrait shows the app rotated, and clicks hit their targets. The loader appears in under 1 s on throttled "Slow 4G" |
| **2. Navigation + camera (greybox)** | Input actions and sources (including Gamepad API), context navigator, focus states, `CameraRig`, GSAP transitions, hash sync, reduced motion, nav dots. Greybox office with boxes for each spot and three greybox hologram spaces | The whole tour, dives, frame focus and back all work using boxes, with every input type |
| **3. 3D UI kit + content** | `ui3d` primitives (panels, text, buttons, video screen, curved screen, letter, extruded logo), fonts, `src/content` data (placeholders), A11y mirror | All content is readable in 3D on every device class |
| **4. Theme system** | Tokens, world theme presets, HUD toggle, office light switch, animated blend, persistence | Toggling blends smoothly and survives a reload |
| **5. Office world** | Blender blockout, then final GLB: corridor and door, desk area, lounge (sofa, coffee table, visitor's armchair), wall of fame, entrance area. Anchors and paths as empties and curves, baked AO. Door intro and clocks | The final office is in place, every anchor is framed correctly, the intro plays, and the clocks show the correct local time and date |
| **6. Avatar** | Optimise Yash's model, check or redo the rig, Mixamo clips, `avatar-anims.glb`, director, choreography, path walking, skip handling | The avatar sits, walks, sits again, presents, makes coffee and waves in step with the tour, with no foot sliding and no visible teleporting |
| **7. Projects** | Hologram shader and hub, dive glitch, the AR/VR, Games and Web spaces, HUD devices (XR controllers, gamepad, remote) that react to input, video and slides pipeline | All three spaces can be navigated with wheel, touch, keyboard and a real gamepad, and the devices animate for every input |
| **8. Experience, About, Contact** | Wall of fame (instanced frames, focus, letter, 3D logo), RPG dialogue system (callout, typewriter, choice list, dialogue tree, emotes, hobby props), tablet handover + contact app (links, resume, vCard, QR), outro | Every interaction works, the deep links open the right frame, and the whole dialogue can be played with mouse, touch, keyboard and gamepad |
| **9. Performance + polish** | Asset compression, lite variants, service worker, adaptive quality, meta and OG tags, favicon, cross-browser and device QA | Lighthouse performance ≥ 70 on mobile, a steady 60 fps on desktop, ≥ 30 fps on a mid-range phone |
| **10. Launch** | Real content, `resume.pdf`, final deploy, README update | The live site is shared |

## 6. 3D scene and asset requirements

### 6.1 Scene concept: "The Office"
A stylized, warm, modern office: semi-realistic, with clean shapes, soft materials and a slightly cozy feel (not photoreal). There is one open-plan room with large windows: a city skyline by day, city lights at night. A short corridor outside the entrance holds the door intro.

The three hologram spaces sit in the same scene, far below the office floor, out of sight. Only the active one is mounted.

**Floor plan (top view, rough):**
```
 ┌───────────────────────── windows (city view) ─────────────────────────┐
 │  [DECOR CORNER]                                [WORK DESK / Hero]      │
 │   bookshelf, plants,                            desk, 2 monitors,      │
 │   file cabinets                                 chair; back wall:      │
 │                                                 signage + clocks       │
 │ [WALL OF        ┌──────── LOUNGE ────────┐                             │
 │  FAME /         │ sofa (avatar)           │  Projects: camera over the  │
 │  Experience]    │ coffee table + holo     │   table toward the holo     │
 │  full feature   │ visitor's armchair      │  About: camera in the       │
 │  wall of frames └─────────────────────────┘   armchair, facing the sofa │
 │                                                                       │
 │  [ENTRANCE / Contact: tablet handover]  ── light switch ── ▌DOOR▐ ── corridor (Intro) │
 └───────────────────────────────────────────────────────────────────────┘
```

**Shot list:**
| View | Spot | Camera shot | Content placement |
|---|---|---|---|
| Intro | Corridor → door → through the room | Dolly in through the door, glide to the desk | Door decal "YASH" |
| Hero | Work desk | Medium-wide 3/4 shot of the avatar at the desk, with the back wall clocks and signage in frame | Signage, title, tagline and clocks on the back wall |
| Projects hub | Lounge | Medium shot over the coffee table, with the sofa and avatar behind the hologram | The three hologram category icons above the table |
| AR/VR space | Hologram space A | Static first-person view | Two panels; XR controllers in the HUD |
| Games space | Hologram space B | Static, centred on the curved screen | Curved screen; gamepad in the HUD |
| Web space | Hologram space C | Static, facing the projection screen | Screen + projector cone; remote in the HUD |
| Experience | Wall of fame | Wide frontal shot; close-up when a frame is focused | Frames, nameplates; letter + 3D logo when focused |
| About | Lounge, from the visitor's armchair | Seated eye level, medium close-up of the avatar on the sofa, with the coffee table in the foreground | Speech callout beside the avatar; choice list in the HUD at the bottom; hobby props on the table |
| Contact | Entrance, beside the door | Standing eye level facing into the office; the avatar walks up close. Then the tablet fills the view | Tablet in the avatar's hand, then in the HUD with the contact app |

### 6.2 Asset list
**Office and corridor:**
| Asset | View | Animated | Interactive | Theme-dependent | Target tris |
|---|---|---|---|---|---|
| Room shell (floor, walls, ceiling, windows, ceiling lights) | All | n/a | n/a | Yes (lights, window view) | 10k |
| Corridor stub + glass door with decal | Intro, Contact | Door open/close | Door ("Back to start") | Light spill | 4k |
| Window exterior: day skyline / night city (cards or simple meshes) | All | Clouds, blinking city lights | n/a | **Yes** | 3k |
| Work desk, office chair, 2 monitors, keyboard, mouse, mug, desk lamp, nameplate | Hero | Monitor textures | Lamp toggles the theme, hover | Glow at night | 15k |
| Wall signage (3D letters) | Hero | Light sweep | Hover | Backlit at night | Text3D |
| Analog wall clock + digital clock panel | Hero | Hands and readout driven by code | Hover shows the full date | LED glow at night | 3k |
| Sofa, coffee table, rug, side plant | Projects | n/a | n/a | n/a | 12k |
| Hologram projector puck + beam | Projects | Beam pulse | Category icons | Brighter at night | 2k + shader |
| Category icons (headset, gamepad, browser) | Projects | Rotate, float | **Select a category** | Holo shader | 3k |
| Wall of fame: feature wall + 15–25 frames (instanced) + nameplates + picture lights | Experience | Frames pop in on arrival | **Focus a frame** | Picture lights at night | 8k |
| Visitor's armchair (camera seat in About) | About | n/a | n/a | n/a | 4k |
| Hobby props (4–6 small items) | About | Pop up and spin | Hover caption | n/a | 6k |
| Speech callout + choice list panels (3D UI, not modelled) | About | Typewriter text, slide-in | **Choices** | Follows the theme | UI |
| Tablet (generic design) with a contact-app screen | Contact | Handover path, screen slide-in | **Take it; links and buttons** | Screen follows the theme | 2k + UI |
| Entrance area: coat rack, plant, welcome mat | Contact | n/a | n/a | n/a | 4k |
| Light switch (by the door) | Contact | Toggle flick | **Toggles the theme** | n/a | 0.2k |
| Decor corner: bookshelf, plants, file cabinets | All | Plant sway | n/a | n/a | 10k |
| Plants, file cabinets, posters, small decor | All | Plant sway | n/a | n/a | 15k |

**Avatar:**
| Asset | Notes | Target |
|---|---|---|
| `avatar.glb`: Yash's model (source: `MyModel/`; the current files are 10–14 MB) | One skinned mesh, ≤ 65 bones, Mixamo-compatible humanoid rig, 1–2 materials | **≤ 30k tris, ≤ 3 MB** (lite: ≤ 10k tris, ≤ 1 MB) |
| `avatar-anims.glb`: the shared clip library (section 4.7.1) | Mixamo clips retargeted to the avatar rig, `Walk` in place, unused tracks removed, keyframes resampled | ≤ 1.5 MB |

**Hologram spaces and HUD devices (lazy-loaded):**
| Asset | Space | Animated | Interactive | Target tris |
|---|---|---|---|---|
| Grid floor, particles, 2 floating panel frames | AR/VR | Panels slide in and out | Links on the info panel | 3k |
| XR controller pair (generic, not a branded device) | AR/VR HUD | Thumbstick tilt, trigger and button press | **Clickable sticks and buttons** | 5k each |
| Neon gaming den + curved screen mesh | Games | Neon pulse | n/a | 6k |
| Gamepad (generic design) | Games HUD | Stick tilt, D-pad and button press, LEDs | **Clickable buttons** | 6k |
| Presentation room, ceiling projector, light cone, flat screen | Web | Slide transitions, projector fan | n/a | 5k |
| Presentation remote | Web HUD | Button press, optional laser dot | **Clickable buttons** | 1.5k |

**Totals:** the office is about 125k tris, the avatar 30k, and the active hologram space with its HUD device about 15k. That is about 170k on screen at most, within the desktop budget. Handhelds use the lite variants.

### 6.3 Asset technical requirements
- **Format:** glTF 2.0 binary (`.glb`), Y-up, units in metres, transforms applied, origin set sensibly per prop.
- **Naming:**
  - Props: `PROP_<name>`.
  - Interactive meshes: `INT_<name>`.
  - Screens: `SCREEN_<name>`.
  - Wall-of-fame frames: `FRAME_<n>`.
  - Light placeholders: `LIGHT_<name>`.
  - Anchors: `CAM_<view>`, `TGT_<view>`, `CNT_<view>`, `AVT_<view>`.
  - Avatar paths: `PATH_<from>_<to>` (curves).
  - Hologram space origins: `HOLO_<arvr|games|web>`.
- **Animation clips:** named `<object>_<action>` (for example `Door_Open`, `Switch_Flick`). Avatar clips use the names in section 4.7.1. Bake to keyframes; no IK or constraints at export.
- **Materials:** at most about 15 materials in the office, using shared texture atlases. Emissive maps for screens, LEDs, signage and hologram parts. Avoid transparency except for glass and the hologram.
- **Textures:** 1024² by default and 2048² at most, compressed to **KTX2** (ETC1S for colour, UASTC for normals). WebP as a fallback.
- **Lighting:**
  - Bake **ambient occlusion only** into a lightmap or vertex colours, because baked light colours would break the theme toggle.
  - Real-time direct light changes per theme: one directional light (sun or moon) with shadows, plus up to 4 point or spot lights (ceiling and desk lamps, picture lights, monitor glow).
  - Environment: drei `<Environment>` with a small HDR, switched per theme.
- **Compression:** `gltf-transform optimize` with Draco or Meshopt, plus KTX2. Office GLB under 5 MB, avatar under 3 MB, each hologram space under 1.5 MB.
- **Lite variants** for lite mode (section 4.9): `<name>-lite.glb` with a simplified mesh (about 50% fewer triangles) and textures at a quarter of the resolution. Target: the whole lite site under 3 MB, excluding media. Both variants must keep the same node, anchor and path names.
- **Sources:**
  - Model in Blender, or start from CC0 packs (Kenney, Quaternius, Poly Pizza).
  - Avatar animations from **Mixamo** (free; needs an Adobe account).
  - Any CC-BY models (Sketchfab) need credits in the "Credits" entry on the contact tablet and in the README.
  - XR controllers and the gamepad must be **generic designs**, not copies of branded hardware.
- **Raw source files** (`MyModel/`, `.blend`, `.fbx`) stay out of git. Only the optimised GLBs go in `public/models/`.

### 6.4 Text and fonts in 3D
- **Body text:** drei `<Text>` (troika SDF) using a `.woff` font, for example Inter or Manrope. It stays crisp at any distance, supports `maxWidth` wrapping and is cheap to render.
- **Headings, signage and name:** drei `<Text3D>` (extruded), using a typeface `.json` converted with facetype.js from a bold display font, for example Poppins Bold or Space Grotesk. Subset the font to Latin to keep it small.
- **Digital clock:** DSEG7 (a seven-segment font, OFL licence) as SDF text with emissive glow.
- **Experience letters:** a serif or handwriting-style font for the letter body and signature, for example Libre Baskerville or Caveat.
- **RPG dialogue:** a clean, readable font for the callout and choices (for example Nunito or Inter), with an optional pixel-style accent font for the "▸" marker and headers.
- Font sizes are set in world units, with a scale factor per device class. Minimum readable size on a handheld is about 14 px on screen.
- Fonts must be licensed for the web (Google Fonts with the OFL licence is fine).

### 6.5 Theme art requirements
| Element | Light (day) | Dark (night) |
|---|---|---|
| Window view | Daytime skyline, soft clouds | Night city, lit windows, a few blinking lights |
| Key light | Warm sun through the windows, soft shadows | Cool moonlight at low intensity |
| Practical lights | Ceiling lights off, lamp off | Warm ceiling lights, desk lamp, picture lights over the wall of fame |
| Emissives | Subtle | Monitors, clock LEDs, signage backlight, hologram all glowing |
| UI panels/text | Off-white panels, dark text | Dark glass panels, light text, accent glow |
| Hologram spaces | Brighter, airy versions | Deep, neon-rich versions |
| Post-processing | None or minimal | Bloom on emissives (desktop/tablet) |
| Accent colour | One brand accent (to be decided, e.g. teal or violet) used in both themes | Same accent, brighter |

### 6.6 Inputs needed from Yash
- [ ] `resume.pdf`
- [ ] Bio, title ("XR, Game & Web Developer"?) and tagline
- [ ] Projects, by category (**AR/VR**, **Games**, **Web**):
  - title, summary, highlights, tech and links for each;
  - AR/VR and Games: a 15–30 s showcase video, plus a full-length YouTube link if there is one;
  - Web: 3–6 screenshots.
- [ ] Work experience entries:
  - company, role, dates, location, highlights;
  - company logo as an **SVG**;
  - letter text (see 6.7).
- [ ] Wall-of-fame extras: education, certifications, awards, event or team photos
- [ ] About:
  - the questions and answers for the RPG dialogue (3.4), with a mood or emote for each answer;
  - languages;
  - hobbies, which become props on the coffee table.
- [ ] Contact: a photo for the tablet's contact app, an availability line, and the final list of links
- [ ] Contact links (email, LinkedIn, GitHub, and others)
- [ ] The avatar model: **to be discussed in phase 6 (Avatar)**. That discussion covers which file in `MyModel/` is the master, a check of the rig, the optimisation, and Mixamo for the animations.
- [ ] Preferred accent colour and fonts (or approve the defaults)
- [x] Order of views confirmed: Intro → Hero → Projects → Experience → About → Contact
- [x] Clocks show the visitor's local time only
- [x] URL: keep `ysd98.github.io/yash/` for now, served from one public repo (see section 8)

### 6.7 Content and legal notes
- **Experience letters:** real letters often contain salary, employee IDs, addresses or signatures. Recommended: a **recreated, styled summary letter** generated from the content data. If a real scan is used, redact personal details first, because everything on the site is public.
- **Company logos:** using logos only to name a former employer is common practice for portfolios. Use the official SVGs and don't distort them. If an employer objects, swap the logo for a text nameplate.
- **Third-party hardware look:** keep the XR controllers, gamepad and headset icons generic.

## 7. Testing matrix
- **Browsers:** Chrome, Edge, Firefox, Safari (macOS and iOS), Samsung Internet.
- **Devices:** desktop 1920×1080, laptop 1366×768, iPad in both orientations, an Android phone and an iPhone in both orientations (checking the rotated mode, that touches land on the right objects, and that the HUD devices never cover content).
- **Full screen:**
  - Android: entering and leaving with the button and with the Back button, the landscape lock, and the CSS rotation dropping.
  - iPhone: the "Add to Home Screen" hint appears, and the installed app opens without browser bars.
  - Desktop and tablet: the button is hidden.
- **Input:**
  - Wheel, trackpad inertia, swipe, keyboard.
  - A real gamepad (Xbox or PlayStation) in every hologram space.
  - Clicking the HUD device buttons.
  - Rapid scrolling during avatar walks: the avatar must fade and reappear, and must not glitch.
- **About dialogue:**
  - Play every question with mouse, touch, keyboard and gamepad.
  - Skipping the typing, turning pages, the follow-up questions, and the ✓ on questions already asked.
  - The callout never covers the avatar's face on handhelds.
- **Contact tablet:**
  - The handover works with a click, a tap, Enter and A.
  - Every link opens correctly; `resume.pdf` and `yash.vcf` download.
  - Handing the tablet back, and the "Back to start" outro.
- **Clocks:** different time zones and locales (DevTools sensor overrides), 12-hour and 24-hour formats, and midnight and date rollover.
- **Video:** autoplay on iOS and Android with low-power mode on, videos pausing when off screen, and posters in lite mode.
- **Deep links:** every hash route, including `#projects/web/<slug>` and `#experience/<company-slug>`, on a cold load.
- **Unsupported path:** force it with a `?nowebgl` debug flag; also test an old browser or a browser with WebGL disabled.
- **Loader and slow network:**
  - Throttle the connection in Chrome DevTools (Slow 4G / 3G) and check how fast the loader appears, the "taking a while" message, and the switch to lite mode.
  - Block an asset with a DevTools request block to check the retry flow.
  - Check that the particles and terminal respond on touch and mouse.
  - Use the debug flags `?lite` and `?slow` to force those paths.
- **Reduced motion, keyboard-only navigation (Tab focus ring), screen reader** (the A11y mirror).

## 8. Deployment
**Setup: one public repo (`YSD98/yash`), with the source and the built site on separate branches. It costs nothing on the free plan.**

| Branch | Contains | Who writes to it |
|---|---|---|
| `Main` | Source code (React, Vite, optimised assets) | Yash |
| `gh-pages` | Only the built site (the contents of `dist/`) | The GitHub Action, automatically. Never edit it by hand |

- `.github/workflows/deploy.yml` runs on every push to `Main`:
  1. It runs `npm ci` and then `npm run build`.
  2. It pushes `dist/` to the `gh-pages` branch with `peaceiris/actions-gh-pages`, using the built-in `GITHUB_TOKEN`, so no extra secrets are needed. The workflow needs `permissions: contents: write`.
- It also copies `dist/index.html` to `dist/404.html` (a safety net for mistyped URLs), and adds an empty `.nojekyll` file so GitHub Pages doesn't run its own Jekyll processing over the files.
- In the repo settings, set **Pages → Source: Deploy from a branch → `gh-pages` / root**.
- To deploy by hand when needed, run `npm run deploy` (the `gh-pages` npm package) from your own machine.
- The site URL is `https://ysd98.github.io/yash/`, so Vite's `base` stays `'/yash/'`.
- Everything is public: the source on `Main`, and the built files and assets on the live site. Nothing secret, such as API keys, private notes or unredacted documents, may ever be committed.
- **Optional later, still free:** to get the shorter URL `https://ysd98.github.io/`, create a public repo named `ysd98.github.io`, point the Action at it, and change `base` to `'/'`. This is not needed now.
- Hash-based deep links (`#projects/web/<slug>`, `#experience/<company-slug>`) avoid GitHub Pages returning 404 for client-side routes.

## 9. Future roadmap (not in the current scope)

### 9.1 Blog
- Long-form posts on XR, games, three.js, and dev notes, written in Markdown/MDX.
- Each post is a real, crawlable HTML page with its own URL, so search engines index it and links to it can be shared.
- In the 3D office, a magazine rack or a bookshelf could link to the blog.

### 9.2 Project case-study pages
- Each project gets its own page at `/projects/<slug>`. A page covers the problem, Yash's role, the process, the tech, results, and a media gallery (video, images, and optionally a small embedded 3D viewer of the project).
- These pages can be reached from the "Read case study" button in each hologram space.

### 9.3 Migration path
- **Recommended:** when 9.1 or 9.2 starts, move the build to **Astro**:
  - The 3D portfolio becomes the home page, with the existing React Three Fiber app mounted as a single React island.
  - Blog posts and case studies become static Markdown/MDX pages.
  - Astro writes real HTML for every page, so GitHub Pages needs no routing workarounds.
- **Fallback:** keep Vite and add React Router with a `HashRouter`. This takes the least work, but the pages are weaker for search engines.

### 9.4 Decisions made now so the later change is cheap
- All 3D code stays self-contained under `src/three/` with a single entry point (`Experience.tsx`), so another framework can mount it without changes.
- Content stays as plain typed data in `src/content/`, never mixed into components. Each project has a stable `slug`, and an optional `caseStudy` field (path to a Markdown file) is reserved for later.
- The deep links (`#projects/<category>/<slug>`) map one-to-one to the future `/projects/<slug>` pages.
- Shared design tokens (colours, fonts) live in `src/theme/tokens.ts`, so the blog and case-study pages can match the 3D site's light and dark themes.
