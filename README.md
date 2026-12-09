# adam-olser.github.io

Personal portfolio — [adam-olser.github.io](https://adam-olser.github.io)

## Stack

- React 19 + TypeScript + Vite
- Plain CSS with theme tokens (`src/index.css`), dark by default
- Dependency-free WebGL particle portrait (`src/portraitMatrix.ts`)
- Lenis for smooth scrolling, simple-icons for the tech stack logos
- Project previews are short looping videos in `public/previews/` recorded from each app
- Prerendered at build time (`scripts/prerender.mjs`) so crawlers see real HTML

## Development

```bash
npm install
npm run dev
```

## Deployment

Pushes to `main` trigger a GitHub Actions build and deploy to GitHub Pages.
