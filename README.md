# yash
My Internet Presence

**The Office**: an interactive 3D single-page portfolio built with React, three.js (React Three Fiber) and Vite, hosted on GitHub Pages.

- Live site: https://ysd98.github.io/yash/
- Development plan: [plannings/portfolioDevPlan.md](plannings/portfolioDevPlan.md)

## Development

Requires Node 22.13 or later (CI uses the version in `.nvmrc`).

```bash
npm install        # install dependencies
npm run dev        # local dev server with hot reload
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build at http://localhost:4173/yash/
npm run lint       # ESLint
npm run format     # Prettier
npm run fonts      # rebuild src/assets/fonts/ from the @fontsource packages (only when fonts change)
```

### Debug URL flags

Add these to the URL (for example `http://localhost:5173/yash/?handheld&debug`):

| Flag        | Effect                                                                           |
| ----------- | -------------------------------------------------------------------------------- |
| `?debug`    | Debug overlay (device, rotation, quality, tour position, last input); full-screen button shown on any device |
| `?handheld` | Treat this device as a phone, so a tall, narrow window shows the rotated landscape mode |
| `?nowebgl`  | Show the "browser not supported" popup                                           |
| `?slow`     | Simulate a slow connection (about 15 KB/s) while the 3D app downloads            |
| `?lite`     | Force lite mode (`?full` forces full quality)                                    |
| `?reducedmotion` | Behave as if the visitor asked for reduced motion (camera moves become cross-fades) |

Deep links work too, for example `#projects/web/web-project-two` or `#experience/company-b`.

### Controls

Only the mouse wheel, the ↑/↓ keys and vertical swipes move to the next or previous section. Sideways input (←/→, sideways swipes and trackpad scrolls) only moves between items: categories in the hub, frames on the wall, and projects or slides inside a project space.

| Input | Sections | Items | Select / back |
| ----- | -------- | ----- | ------------- |
| Mouse wheel, trackpad | Scroll up or down (one step per gesture) | Sideways trackpad scroll | Click objects; the dots on the right jump to a section |
| Touch | Swipe up (next) or down (previous) | Swipe left or right | Tap objects |
| Keyboard | ↑ / ↓ | ← / →, 1–9 | Enter selects; Esc or Backspace goes back |
| Gamepad | D-pad or stick up / down | D-pad or stick left / right | A selects; B goes back; Start skips the intro |

**Light and dark:** the sun/moon button in the top-right corner, the desk lamp in the office, or the T key. The scene blends between day and night, and the choice is remembered. Until a choice is made, the site follows the system's light/dark setting.

In About, ↑/↓ first walk through the questions, then carry on to the previous or next section. Inside a project space or a focused frame, scrolling and swiping step through the items, and past the last one returns to the overview. Any input skips the door intro.

### Accessibility

Everything in the 3D office is also on the page as plain HTML (`src/app/A11yMirror.tsx`), built from the same files in `src/content/`. Screen readers read it, and keyboard users see it as a text version when they press Tab; Esc returns to the 3D tour.

### Content and fonts

All text comes from `src/content/` (placeholders for now). The 3D text fonts cover Latin letters plus · – — ’ “ ” • …; avoid other symbols in content (the dev build warns about them).

### The office (3D world)

The office is built entirely in code with three.js, with no model files (`src/three/worlds/office/`):

- `anchors.ts`: where the cameras, the avatar and the content go, plus the avatar's walking routes.
- `props.ts`: where the furniture stands.
- `scenery.ts`: the room, the corridor and all the static furniture, made from simple shapes and merged into one mesh per material (`StaticOffice.tsx`), so the whole room costs about twenty draw calls.
- `parts/`: everything that moves or can be clicked: the door, city view, monitors, clocks, lamp, plants, ceiling fan, hologram icons, wall-of-fame frames, light switch and tablet.
- `kit/`: textures and screens drawn on canvases (wood, plaster, fabric, the skyline, code on the monitor, the LED clock).

The colours for day and night are in `themes.ts`. The clocks show the visitor's own local time and date. Modelled assets can replace any part later, as long as they keep the anchors.

## Deployment

Every push to `Main` runs `.github/workflows/deploy.yml`, which lints, builds, and publishes `dist/` to the `gh-pages` branch. GitHub Pages serves that branch.

| Branch     | Contents                                     |
| ---------- | -------------------------------------------- |
| `Main`     | Source code                                  |
| `gh-pages` | Built site only; written by the GitHub Action |
