# Vedika Chauhan · Portfolio

Source for my personal portfolio at **[elektra-v.github.io](https://elektra-v.github.io/)**: a single-page site covering selected AI research and engineering work, plus two long-form case studies. Built with Astro and Tailwind CSS, shipped as a fully static site on GitHub Pages.

[Live site](https://elektra-v.github.io/) · [LinkedIn](https://www.linkedin.com/in/vedika-chauhan) · [GitHub](https://github.com/Elektra-V) · [Email](mailto:contact.vedikachauhan@gmail.com)

[![Deploy to GitHub Pages](https://github.com/Elektra-V/Elektra-V.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Elektra-V/Elektra-V.github.io/actions/workflows/deploy.yml)
![Astro](https://img.shields.io/badge/Astro-7-FF5D01?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Hosted on GitHub Pages](https://img.shields.io/badge/hosted_on-GitHub_Pages-222222?logo=github&logoColor=white)

[![Portfolio preview](public/og.png)](https://elektra-v.github.io/)

## What's on the site

- **Selected work** with featured research projects and an engineering project stream, alongside two dedicated case studies.
- **Research** focus areas, manuscripts and reports, and academic references.
- **Experience, skills and about**, including an animated-by-scroll timeline and spoken languages.
- **Contact** by email, LinkedIn and GitHub, with the CV as the only downloadable document.
- **No trackers, analytics, contact forms or third-party scripts.** The font is self-hosted and all motion code is bundled locally.

Case studies:

- **Experience Replay against Catastrophic Forgetting in Pretrained VLA Models** (`/projects/vla-experience-replay/`): master's thesis overview, kept deliberately high-level while the thesis is in progress.
- **Analysing and Adapting XAI Methods for Automatic Speech Recognition** (`/projects/explainable-asr/`): turning Whisper attributions into phone-level and utterance-level explanations.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [Astro 7](https://astro.build) with static output and zero framework JavaScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) via `@tailwindcss/vite`, plus a small component layer in `src/styles/global.css` |
| Language | TypeScript (strict config), Astro components |
| Scroll motion | [Lenis](https://github.com/darkroomengineering/lenis) with a custom single-loop pipeline in `src/scripts/motion.ts` |
| Font | [Inter Variable](https://fontsource.org/fonts/inter-variable) self-hosted through `@fontsource-variable/inter` |
| Build extras | `@astrojs/sitemap`, `sharp` for generating the social card and touch icon |
| Hosting | GitHub Pages via GitHub Actions |

## Project structure

```text
.
├── .github/workflows/deploy.yml   # build and deploy to GitHub Pages on every push to main
├── public/                        # favicon, touch icon, og.png, robots.txt, CV PDF
├── scripts/
│   ├── make-assets.mjs            # generates public/og.png and public/apple-touch-icon.png
│   └── redact-cv.py               # removes the phone number from the CV PDF text layer
├── src/
│   ├── assets/headshot.jpg        # source photo; Astro emits AVIF, WebP and JPG variants
│   ├── components/                # Nav, Footer, cards, StatementStack, ScrollRail, SectionHeader
│   ├── data/                      # typed content: site, projects, research, experience, skills
│   ├── layouts/                   # Base (head, SEO, JSON-LD) and CaseStudy
│   ├── pages/                     # index, 404 and projects/*
│   ├── scripts/motion.ts          # smooth scrolling and every scroll-linked visual
│   └── styles/global.css          # Tailwind import, palette tokens, components, motion CSS
├── astro.config.mjs               # site URL, sitemap integration, Tailwind Vite plugin
└── package.json
```

## Run locally

Requires **Node 22+** and npm.

```bash
npm install
npm run dev        # development server at http://localhost:4321
npm run build      # production build in dist/
npm run preview    # serve the production build locally
```

## Editing content

All copy lives in typed data files. Routine updates do not need any HTML editing.

| File | What it controls |
|---|---|
| `src/data/site.ts` | Name, role, SEO title and description, email, social links, availability, navigation |
| `src/data/projects.ts` | Featured research cards, engineering projects and more projects |
| `src/data/research.ts` | Research focus, manuscripts and reports, references |
| `src/data/experience.ts` | Experience timeline and education |
| `src/data/skills.ts` | Skill groups and spoken languages |

Case-study pages:

- `src/pages/projects/vla-experience-replay.astro`: master's thesis overview (in progress; intentionally high-level, no unpublished numbers)
- `src/pages/projects/explainable-asr.astro`: XAI for ASR case study

## Motion and interaction

The scroll experience is deliberately framework-free: no GSAP, no ScrollTrigger and no scroll-driven CSS animations.

- **One frame loop.** `src/scripts/motion.ts` creates Lenis with `autoRaf: false` and drives it from a single `requestAnimationFrame` loop. `lenis.raf(time)` runs first, then every scroll-linked update reads the same scroll value in the same tick. Element offsets are cached and re-measured only on load, resize, font load or a mode change, so nothing reads layout while scrolling.
- **Fine pointers only.** Lenis runs on devices matching `(pointer: fine)`. Touch and other coarse pointers keep native scrolling and update from a passive `scroll` listener.
- **Shared viewport lines.** A reading line at 45% of the viewport drives the nav, section rail, work outline and timeline dots. Grouped reveals fire at 85% of the viewport. Anchor clicks land sections 88px below the top to clear the fixed header (matching `scroll-padding-top: 5.5rem`), while `#approach` lands flush with the top. A negative `scroll-margin-top` gives native scrolling on touch devices the same landing.
- **Staged statement sequence.** `src/components/StatementStack.astro` places three statements between the hero and selected work. On desktop-sized viewports the section is a 300vh sticky stage: panel 1 settles before the pin, then panels 2 and 3 slide over the stationary previous panel, one at a time. Each sentence reveals its words once on arrival with a time-based masked reveal and holds before the next push.
- **Compositor-only movement.** Section tints, orb glows and the statement watermark are static. Only the hero grid, headshot, contact watermark, progress bars, timeline line and incoming statement panel move during scroll. Word reveals keep a composited rest transform, so reveal transitions never invalidate layout.
- **Graceful fallbacks.** Without JavaScript, or with `prefers-reduced-motion: reduce`, the panels sit in normal flow, all text is visible immediately and scrolling stays native. Small viewports (under 768px wide) and short viewports (under 640px tall) use the same normal-flow layout with intersection reveals.

Statement timeline, measured in viewport heights of scroll inside `#approach`:

| Scroll position | What happens |
|---|---|
| Before the pin | Panel 1 reveals its words while the section is still entering |
| `0` to `35vh` | Panel 1 holds; the stage stays pinned |
| `35vh` to `65vh` | Panel 2 slides over the stationary panel 1 |
| `65vh` to `105vh` | Panel 2 reveals on arrival, then holds |
| `105vh` to `135vh` | Panel 3 slides over the stationary panel 2 |
| `135vh` to `200vh` | Panel 3 reveals on arrival, then holds |
| `200vh` to `300vh` | The stage releases and scrolls away as Work enters |

## Design tokens

Tokens live in the `@theme` block of `src/styles/global.css` and are consumed as Tailwind utilities and CSS variables.

| Token | Value | Use |
|---|---|---|
| `--color-paper` | `#efecec` | Page background |
| `--color-card` | `#faf8f6` | Cards and elevated surfaces |
| `--color-ink` | `#404348` | Body text |
| `--color-ink-deep` | `#2e3035` | Headings and strong contrast |
| `--color-muted` | `#6d6b73` | Secondary text |
| `--color-line` | `#dcd5d0` | Borders and dividers |
| `--color-accent` | `#ffb81d` | Fills, graphics, highlights and dark-surface accents |
| `--color-accent-dark` | `#8a5800` | Small accent text on light surfaces |
| `--color-tan` | `#c89c76` | Secondary glows, gradients and subtle details |

Golden yellow (`--color-accent`) is never used as text on a light background: use `text-accent-dark` there. On the dark statement panels and the contact card, `accent` is allowed for small labels. Typography is Inter Variable, self-hosted through `@fontsource-variable/inter`.

## Accessibility

- Every section, link and sentence is present in the HTML without JavaScript; motion-only CSS is scoped under the `.js` class.
- `prefers-reduced-motion: reduce` turns off smooth scrolling, staging, parallax and split-word reveals, and shows all content immediately.
- Skip link to `#main`, visible `:focus-visible` outlines, semantic landmarks and labelled controls, and decorative artwork marked `aria-hidden`.
- The only downloadable document is the public CV (`public/vedika-chauhan-cv.pdf`), with the phone number removed from its PDF text layer. The phone number and city are not published on the site.

## Assets and scripts

- `src/assets/headshot.jpg`: cropped square source; Astro generates responsive AVIF, WebP and JPG variants at build time.
- `public/og.png` and `public/apple-touch-icon.png`: regenerate with `node scripts/make-assets.mjs`. The Apple touch icon is rendered from `public/favicon.svg`.
- `public/vedika-chauhan-cv.pdf`: public CV with the phone number removed from the PDF text layer. Regenerate from the original file with:

  ```bash
  pip install pypdf
  python scripts/redact-cv.py ~/Downloads/Vedika_CV.pdf public/vedika-chauhan-cv.pdf
  ```

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`, which installs dependencies with `npm ci`, builds the site and deploys `dist/` to GitHub Pages. In the repository settings, **Pages → Build and deployment → Source** must be set to **GitHub Actions** (one-time setup).

## Content note

The written copy, CV and photographs in this repository are personal to Vedika Chauhan and are not intended for reuse. The code is shared as a reference for the layout, motion system and static build setup.
