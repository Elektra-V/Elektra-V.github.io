# Vedika Chauhan Portfolio

Personal portfolio site for **Vedika Chauhan**, AI engineer and applied researcher.
Built with [Astro](https://astro.build) and [Tailwind CSS v4](https://tailwindcss.com), deployed as a static site to GitHub Pages.

Live at: <https://elektra-v.github.io/>

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build → dist/
npm run preview    # preview the production build
```

Requires Node 22+.

## Editing content

All content lives in typed data files; no HTML surgery needed for routine updates.

| File | What it controls |
|---|---|
| `src/data/site.ts` | Name, SEO title/description, email, social links, availability, nav items |
| `src/data/projects.ts` | Featured research cards, engineering projects, more projects |
| `src/data/research.ts` | Research focus, manuscripts & reports, references |
| `src/data/experience.ts` | Experience timeline and education |
| `src/data/skills.ts` | Skill groups and spoken languages |

Case-study pages:

- `src/pages/projects/vla-experience-replay.astro`: master's thesis overview (in progress; intentionally high-level, no unpublished numbers)
- `src/pages/projects/explainable-asr.astro`: XAI for ASR case study

## Motion & interaction

- `src/scripts/motion.ts` bundles Lenis smooth scrolling (fine pointers only) and drives it from one same-frame requestAnimationFrame loop. `lenis.raf(time)` runs first, then all scroll-linked visuals update from cached element offsets in the same tick, so nothing waits for a second frame or measures layout while scrolling. Geometry is re-measured only on load, resize, font load or statement mode changes.
- The motion system uses one reading line (45% of viewport height) for nav, rail, work aside and timeline dots, and one reveal line (85% of viewport height) for grouped reveals. Anchor clicks land normal sections 88px below the header (matching `scroll-padding-top: 5.5rem`) and land the full-screen statement stage at the top; a negative `scroll-margin-top` on the staged section gives native scrolling on touch devices the same landing.
- `src/components/StatementStack.astro`: the three statement panels between the hero and selected work. On desktop-sized viewports the section is a 300vh sticky stage: panel 1 settles before the pin, then panels 2 and 3 slide over the stationary previous panel. Each sentence reveals once on arrival with a time-based masked word reveal and holds before the next push; at 200vh of internal scroll the stage releases into Work. On small or short viewports, and under reduced motion or no JavaScript, the panels stay in normal flow and reveal on intersection.
- Section backgrounds (`section-tint`), orb glows and the statement watermark are static; only the hero grid, headshot, contact watermark, progress bars and incoming statement panel move on the compositor. Everything stays readable without JavaScript and falls back to native scrolling under `prefers-reduced-motion: reduce`.
- `src/components/ScrollRail.astro`: numbered section rail shown from 1280px wide, paired with the top scroll-progress bar in `src/layouts/Base.astro`.
- Palette tokens live in `src/styles/global.css` (`@theme`): warm off-white paper, charcoal ink, golden yellow accent and warm tan. Use `text-accent-dark` for small accent text on light surfaces; `accent` is for fills, graphics and dark backgrounds.

## Assets & scripts

- `src/assets/headshot.jpg`: cropped square source; Astro generates responsive AVIF/WebP/JPG variants at build time.
- `public/og.png`, `public/apple-touch-icon.png`: regenerate with `node scripts/make-assets.mjs` (uses the same palette as the site; the touch icon is rendered from `public/favicon.svg`).
- `public/vedika-chauhan-cv.pdf`: public CV with the phone number removed from the PDF text layer. Regenerate from `~/Downloads/Vedika_CV.pdf` with:

  ```bash
  pip install pypdf
  python scripts/redact-cv.py ~/Downloads/Vedika_CV.pdf public/vedika-chauhan-cv.pdf
  ```

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site and deploys it to GitHub Pages.
In the repository settings, **Pages → Build and deployment → Source** must be set to **GitHub Actions** (one-time setup).
