# Vedika Chauhan — Portfolio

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
| `src/data/research.ts` | Research focus, manuscripts & reports, supervisors |
| `src/data/experience.ts` | Experience timeline and education |
| `src/data/skills.ts` | Skill groups and spoken languages |

Case-study pages:

- `src/pages/projects/vla-experience-replay.astro` — master's thesis overview (in progress; intentionally high-level, no unpublished numbers)
- `src/pages/projects/explainable-asr.astro` — XAI for ASR case study

## Assets & scripts

- `src/assets/headshot.jpg` — cropped square source; Astro generates responsive AVIF/WebP/JPG variants at build time.
- `public/og.png`, `public/apple-touch-icon.png` — regenerate with `node scripts/make-assets.mjs`.
- `public/vedika-chauhan-cv.pdf` — public CV with the phone number removed from the PDF text layer. Regenerate from `~/Downloads/Vedika_CV.pdf` with:

  ```bash
  pip install pypdf
  python scripts/redact-cv.py ~/Downloads/Vedika_CV.pdf public/vedika-chauhan-cv.pdf
  ```

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site and deploys it to GitHub Pages.
In the repository settings, **Pages → Build and deployment → Source** must be set to **GitHub Actions** (one-time setup).
