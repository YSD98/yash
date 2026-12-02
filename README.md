# yash
My Internet Presence

**The Office**: an interactive 3D single-page portfolio built with React, three.js (React Three Fiber) and Vite, hosted on GitHub Pages.

- Live site: https://ysd98.github.io/yash/
- Development plan: [portfolioDevPlan.md](portfolioDevPlan.md)

## Development

Requires Node 22.13 or later (CI uses the version in `.nvmrc`).

```bash
npm install        # install dependencies
npm run dev        # local dev server with hot reload
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build at http://localhost:4173/yash/
npm run lint       # ESLint
npm run format     # Prettier
```

## Deployment

Every push to `Main` runs `.github/workflows/deploy.yml`, which lints, builds, and publishes `dist/` to the `gh-pages` branch. GitHub Pages serves that branch.

| Branch     | Contents                                     |
| ---------- | -------------------------------------------- |
| `Main`     | Source code                                  |
| `gh-pages` | Built site only; written by the GitHub Action |
