import Lenis from 'lenis';

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasObserver = 'IntersectionObserver' in window;

type SplitElement = HTMLElement;

function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitReady === 'true') {
    return Array.from(el.querySelectorAll<HTMLElement>('.word-inner'));
  }

  const words = (el.textContent ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const fragment = document.createDocumentFragment();
  words.forEach((word, index) => {
    const outer = document.createElement('span');
    outer.className = 'word';
    outer.style.setProperty('--wi', String(index));

    const inner = document.createElement('span');
    inner.className = 'word-inner';
    inner.textContent = word;

    outer.appendChild(inner);
    fragment.appendChild(outer);
    if (index < words.length - 1) fragment.appendChild(document.createTextNode(' '));
  });

  el.replaceChildren(fragment);
  el.classList.add('is-split');
  el.dataset.splitReady = 'true';
  return Array.from(el.querySelectorAll<HTMLElement>('.word-inner'));
}

function splitScrubWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitReady === 'true') {
    return Array.from(el.querySelectorAll<HTMLElement>('.scrub-word'));
  }

  const words = (el.textContent ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const fragment = document.createDocumentFragment();
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'scrub-word';
    span.style.setProperty('--wi', String(index));
    span.textContent = word;
    fragment.appendChild(span);
    if (index < words.length - 1) fragment.appendChild(document.createTextNode(' '));
  });

  el.replaceChildren(fragment);
  el.classList.add('scrub-ready');
  el.dataset.splitReady = 'true';
  return Array.from(el.querySelectorAll<HTMLElement>('.scrub-word'));
}

/* ------------------------------------------------------------------
   Static / reduced-motion fallback: reveal everything and keep native
   browser scrolling. No pinning, scrubbing or smooth-scroll layer.
   ------------------------------------------------------------------ */
if (prefersReduced || !hasObserver) {
  document
    .querySelectorAll<HTMLElement>('[data-reveal], [data-split-reveal]')
    .forEach((el) => el.classList.add('is-visible'));
}

if (!prefersReduced && hasObserver) {
  /* ----------------------------------------------------------------
     1. Word-by-word mask reveals for headings and titles
     ---------------------------------------------------------------- */
  const splitEls = Array.from(document.querySelectorAll<SplitElement>('[data-split-reveal]'));
  splitEls.forEach((el) => splitWords(el));

  const revealEls = Array.from(
    document.querySelectorAll<HTMLElement>('[data-reveal], [data-split-reveal]')
  );
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -7% 0px', threshold: 0.08 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ----------------------------------------------------------------
     2. Smooth scrolling (wheel / trackpad, not touch)
     ---------------------------------------------------------------- */
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (finePointer) {
    new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      autoRaf: true,
      anchors: { offset: -76, duration: 1.1 },
    });
  }

  /* ----------------------------------------------------------------
     3. Scroll-scrubbed statement sequence
     ---------------------------------------------------------------- */
  const pinQuery = window.matchMedia('(min-width: 768px) and (min-height: 640px)');
  const scrubs = Array.from(document.querySelectorAll<HTMLElement>('[data-statement]'))
    .map((panel) => {
      const textEl = panel.querySelector<HTMLElement>('[data-scrub-text]');
      if (!textEl) return null;
      return { panel, words: splitScrubWords(textEl) };
    })
    .filter((item): item is { panel: HTMLElement; words: HTMLElement[] } => Boolean(item && item.words.length));

  const updateStatements = () => {
    const vh = window.innerHeight;
    const pinned = pinQuery.matches;

    // Batch reads before writes so the browser only measures once per frame.
    const frames = scrubs
      .map((item) => ({ item, rect: item.panel.getBoundingClientRect() }))
      .filter(({ rect }) => rect.bottom > -vh * 0.25 && rect.top < vh * 1.25);

    for (const { item, rect } of frames) {
      // Pinned panels start scrubbing as they enter the viewport and finish
      // after the first fifth of their pinned dwell. The rest of the pin holds
      // the complete sentence fully visible before the next panel arrives.
      const progress = pinned
        ? clamp((vh - rect.top) / (vh * 1.2))
        : clamp((vh * 0.92 - rect.top) / (vh * 0.68));

      const { panel, words } = item;
      panel.style.setProperty('--sp', progress.toFixed(4));

      const count = words.length;
      for (let i = 0; i < count; i++) {
        const threshold = count > 1 ? (i / (count - 1)) * 0.62 : 0;
        const local = easeOutCubic(clamp((progress - threshold) / 0.38));
        const word = words[i];
        word.style.opacity = (0.14 + 0.86 * local).toFixed(3);
        word.style.transform = `translate3d(0, ${((1 - local) * 0.38).toFixed(3)}em, 0)`;
      }
    }
  };

  /* ----------------------------------------------------------------
     4. Section background wipes
     ---------------------------------------------------------------- */
  const wipes = Array.from(document.querySelectorAll<HTMLElement>('[data-section-wipe]'));
  const updateWipes = () => {
    const vh = window.innerHeight;
    const frames = wipes
      .map((el) => ({ el, rect: el.getBoundingClientRect() }))
      .filter(({ rect }) => rect.bottom >= 0 && rect.top <= vh);
    for (const { el, rect } of frames) {
      const progress = clamp((vh * 0.92 - rect.top) / (vh * 0.74));
      el.style.setProperty('--wipe-p', progress.toFixed(4));
    }
  };

  /* ----------------------------------------------------------------
     5. Parallax layers
     ---------------------------------------------------------------- */
  const parallaxItems = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]')).map(
    (el) => ({
      el,
      speed: Number.parseFloat(el.dataset.parallax ?? '0') || 0,
      y: 0,
    })
  );
  parallaxItems.forEach(({ el }) => {
    el.style.willChange = 'transform';
  });

  const updateParallax = () => {
    const vh = window.innerHeight;
    const scrollY = window.scrollY;
    const viewportCenter = scrollY + vh / 2;

    // Read first, then write, to avoid layout thrashing between layers.
    const frames = [];
    for (const item of parallaxItems) {
      const rect = item.el.getBoundingClientRect();
      if (rect.bottom < -180 || rect.top > vh + 180) continue;
      frames.push({ item, rect });
    }

    for (const { item, rect } of frames) {
      // Remove the current translation from the measured box to avoid feedback.
      const rawTop = rect.top + scrollY - item.y;
      const center = rawTop + rect.height / 2;
      item.y = -(center - viewportCenter) * item.speed;
      item.el.style.transform = `translate3d(0, ${item.y.toFixed(2)}px, 0)`;
    }
  };

  /* ----------------------------------------------------------------
     6. Experience timeline progress
     ---------------------------------------------------------------- */
  const timeline = document.querySelector<HTMLElement>('[data-timeline]');
  const updateTimeline = () => {
    if (!timeline) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;
    timeline.style.setProperty('--timeline-p', clamp((vh * 0.64 - rect.top) / rect.height).toFixed(4));
  };

  /* ----------------------------------------------------------------
     7. Pinned work section: active category + progress line
     ---------------------------------------------------------------- */
  const workAside = document.querySelector<HTMLElement>('[data-work-aside]');
  const workStream = document.querySelector<HTMLElement>('[data-work-stream]');
  const workGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-work-group]'));
  const workLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-work-stage-link]'));

  const updateWork = () => {
    if (!workStream) return;
    const vh = window.innerHeight;
    const streamRect = workStream.getBoundingClientRect();
    const overall = clamp((vh * 0.5 - streamRect.top) / Math.max(1, streamRect.height));
    workAside?.style.setProperty('--work-p', overall.toFixed(4));

    const nearViewport = streamRect.bottom > -vh * 0.2 && streamRect.top < vh * 1.2;
    if (!nearViewport && workGroups.length > 0) {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (!atBottom) return;
    }

    const marker = vh * 0.42;
    let active = workGroups[0]?.dataset.workGroup ?? '';
    for (const group of workGroups) {
      if (group.getBoundingClientRect().top <= marker) active = group.dataset.workGroup ?? active;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      active = workGroups[workGroups.length - 1]?.dataset.workGroup ?? active;
    }

    for (const link of workLinks) {
      const isActive = link.dataset.workStageLink === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };

  /* ----------------------------------------------------------------
     8. Scroll progress + active section navigation
     ---------------------------------------------------------------- */
  const progressEl = document.querySelector<HTMLElement>('.scroll-progress');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-link], [data-rail-link]'));

  const updateScrollState = () => {
    const vh = window.innerHeight;
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    progressEl?.style.setProperty('--scroll-p', clamp(scrollY / maxScroll).toFixed(4));

    if (sections.length === 0) return;
    const marker = scrollY + vh * 0.35;
    let current = '';
    for (const section of sections) {
      const top = section.getBoundingClientRect().top + scrollY;
      if (top <= marker) current = section.id;
    }
    if (scrollY + vh >= document.documentElement.scrollHeight - 6) {
      current = sections[sections.length - 1]?.id ?? current;
    }

    for (const link of navLinks) {
      const isActive = link.dataset.section === current;
      link.classList.toggle('is-active', isActive);
      if (link.hasAttribute('data-rail-link')) {
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  };

  /* ----------------------------------------------------------------
     9. One rAF-throttled scroll loop drives everything
     ---------------------------------------------------------------- */
  let ticking = false;
  const updateAll = () => {
    ticking = false;
    updateScrollState();
    updateWipes();
    updateStatements();
    updateParallax();
    updateTimeline();
    updateWork();
  };
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateAll);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('load', requestUpdate);
  document.fonts?.ready.then(requestUpdate).catch(() => {});
  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(requestUpdate);
    resizeObserver.observe(document.body);
  }

  // Make sure everything is measured after the initial split/render pass.
  requestUpdate();
  window.requestAnimationFrame(updateAll);
}
