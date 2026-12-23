import Lenis from 'lenis';

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasObserver = 'IntersectionObserver' in window;

/* Shared viewport lines. The reading line drives nav, rail, work and timeline
   state; reveals fire when a group's top crosses 85% of the viewport. */
const READING_LINE = 0.45;
const REVEAL_ROOT_MARGIN = '0px 0px -15% 0px';
const HEADER_OFFSET = 88; // matches html { scroll-padding-top: 5.5rem }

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

/* Layout offset that ignores transforms, so reveal/parallax transforms never
   contaminate cached geometry. Only called during measure, never per frame. */
function getDocumentTop(el: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/* ------------------------------------------------------------------
   Static / reduced-motion fallback: reveal everything and keep native
   browser scrolling. No staging, hidden text or smooth-scroll layer.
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
    { rootMargin: REVEAL_ROOT_MARGIN, threshold: 0 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ----------------------------------------------------------------
     2. Smooth scrolling (wheel / trackpad, not touch)
     ---------------------------------------------------------------- */
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  let lenis: Lenis | null = null;
  if (finePointer) {
    lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      autoRaf: false,
      anchors: false,
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
  }

  /* ----------------------------------------------------------------
     3. Cached element references and geometry
     ---------------------------------------------------------------- */
  const parallaxItems = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]')).map(
    (el) => ({
      el,
      speed: Number.parseFloat(el.dataset.parallax ?? '0') || 0,
      baseTop: 0,
      height: 0,
      y: 0,
    })
  );
  parallaxItems.forEach(({ el }) => {
    el.style.willChange = 'transform';
  });

  const timeline = document.querySelector<HTMLElement>('[data-timeline]');
  const timelineProgress = timeline?.querySelector<HTMLElement>('.timeline-progress') ?? null;
  const timelineItems = Array.from(
    document.querySelectorAll<HTMLElement>('[data-timeline] .timeline-item')
  ).map((el) => ({ el, top: 0, reached: false }));

  const workAside = document.querySelector<HTMLElement>('[data-work-aside]');
  const workProgress = workAside?.querySelector<HTMLElement>('.work-progress > span') ?? null;
  const workStream = document.querySelector<HTMLElement>('[data-work-stream]');
  const workGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-work-group]')).map(
    (el) => ({ el, key: el.dataset.workGroup ?? '', top: 0 })
  );
  const workLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-work-stage-link]')
  ).map((link) => ({ link, active: false }));

  const progressBar = document.querySelector<HTMLElement>('.scroll-progress__bar');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]')).map(
    (el) => ({ el, id: el.id, top: 0 })
  );
  const navLinks = Array.from(
    document.querySelectorAll<HTMLElement>('[data-nav-link], [data-rail-link]')
  ).map((link) => ({ link, active: false }));

  let vh = window.innerHeight;
  let docHeight = document.documentElement.scrollHeight;
  let maxScroll = Math.max(1, docHeight - vh);
  let timelineTop = 0;
  let timelineHeight = 0;
  let workStreamTop = 0;
  let workStreamHeight = 0;

  const measure = () => {
    vh = window.innerHeight;
    docHeight = document.documentElement.scrollHeight;
    maxScroll = Math.max(1, docHeight - vh);

    for (const section of sections) section.top = getDocumentTop(section.el);

    for (const item of parallaxItems) {
      item.baseTop = getDocumentTop(item.el);
      item.height = item.el.offsetHeight;
    }

    if (timeline) {
      timelineTop = getDocumentTop(timeline);
      timelineHeight = timeline.offsetHeight;
    }
    for (const item of timelineItems) item.top = getDocumentTop(item.el);

    if (workStream) {
      workStreamTop = getDocumentTop(workStream);
      workStreamHeight = workStream.offsetHeight;
    }
    for (const group of workGroups) group.top = getDocumentTop(group.el);
  };

  /* ----------------------------------------------------------------
     4. Parallax layers (compositor-only transforms, cached geometry)
     ---------------------------------------------------------------- */
  const updateParallax = (scrollY: number) => {
    const viewportCenter = scrollY + vh / 2;
    for (const item of parallaxItems) {
      if (item.baseTop + item.height < scrollY - 180 || item.baseTop > scrollY + vh + 180) {
        continue;
      }
      const center = item.baseTop + item.height / 2;
      const y = -(center - viewportCenter) * item.speed;
      if (Math.abs(y - item.y) < 0.05) continue;
      item.y = y;
      item.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
  };

  /* ----------------------------------------------------------------
     5. Experience timeline progress and dots
     ---------------------------------------------------------------- */
  let lastTimelineP = -1;
  const updateTimeline = (scrollY: number) => {
    if (!timeline) return;
    const marker = scrollY + vh * READING_LINE;
    const p = clamp((marker - timelineTop) / Math.max(1, timelineHeight));
    if (timelineProgress && Math.abs(p - lastTimelineP) > 0.0005) {
      lastTimelineP = p;
      timelineProgress.style.transform = `scaleY(${p.toFixed(4)})`;
    }
    for (const item of timelineItems) {
      const reached = item.top <= marker;
      if (reached === item.reached) continue;
      item.reached = reached;
      item.el.classList.toggle('is-reached', reached);
    }
  };

  /* ----------------------------------------------------------------
     6. Pinned work section: active category + progress line
     ---------------------------------------------------------------- */
  let lastWorkP = -1;
  const updateWork = (scrollY: number) => {
    if (!workStream) return;
    const marker = scrollY + vh * READING_LINE;
    const p = clamp((marker - workStreamTop) / Math.max(1, workStreamHeight));
    if (workProgress && Math.abs(p - lastWorkP) > 0.0005) {
      lastWorkP = p;
      workProgress.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    let active = workGroups[0]?.key ?? '';
    for (const group of workGroups) {
      if (group.top <= marker) active = group.key;
    }
    if (scrollY + vh >= docHeight - 8) {
      active = workGroups[workGroups.length - 1]?.key ?? active;
    }

    for (const state of workLinks) {
      const isActive = state.link.dataset.workStageLink === active;
      if (isActive === state.active) continue;
      state.active = isActive;
      state.link.classList.toggle('is-active', isActive);
      if (isActive) state.link.setAttribute('aria-current', 'true');
      else state.link.removeAttribute('aria-current');
    }
  };

  /* ----------------------------------------------------------------
     7. Scroll progress + active section navigation
     ---------------------------------------------------------------- */
  let lastScrollP = -1;
  const updateScrollState = (scrollY: number) => {
    const p = clamp(scrollY / maxScroll);
    if (progressBar && Math.abs(p - lastScrollP) > 0.0005) {
      lastScrollP = p;
      progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    if (sections.length === 0) return;
    const marker = scrollY + vh * READING_LINE;
    let current = '';
    for (const section of sections) {
      if (section.top <= marker) current = section.id;
    }
    if (scrollY + vh >= docHeight - 6) {
      current = sections[sections.length - 1]?.id ?? current;
    }

    for (const state of navLinks) {
      const isActive = state.link.dataset.section === current;
      if (isActive === state.active) continue;
      state.active = isActive;
      state.link.classList.toggle('is-active', isActive);
      if (state.link.hasAttribute('data-rail-link')) {
        if (isActive) state.link.setAttribute('aria-current', 'location');
        else state.link.removeAttribute('aria-current');
      }
    }
  };

  /* ----------------------------------------------------------------
     8. One same-frame loop drives Lenis and every scroll-linked visual
     ---------------------------------------------------------------- */
  let needsMeasure = true;
  let needsUpdate = true;
  let lastScrollY = -1;
  let rafId = 0;

  const getScrollY = () => (lenis ? lenis.animatedScroll : window.scrollY);

  const updateAll = () => {
    if (needsMeasure) {
      measure();
      needsMeasure = false;
    }
    const scrollY = getScrollY();
    if (!needsUpdate && scrollY === lastScrollY) return;
    needsUpdate = false;
    lastScrollY = scrollY;

    updateScrollState(scrollY);
    updateParallax(scrollY);
    updateTimeline(scrollY);
    updateWork(scrollY);
  };

  const requestUpdate = () => {
    needsUpdate = true;
    if (lenis) return;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      updateAll();
    });
  };

  const requestMeasure = () => {
    needsMeasure = true;
    requestUpdate();
  };

  if (lenis) {
    const activeLenis = lenis;
    const lenisLoop = (time: number) => {
      activeLenis.raf(time);
      updateAll();
      requestAnimationFrame(lenisLoop);
    };
    requestAnimationFrame(lenisLoop);
  } else {
    window.addEventListener('scroll', requestUpdate, { passive: true });
  }

  window.addEventListener('resize', requestMeasure, { passive: true });
  window.addEventListener('load', requestMeasure);
  document.fonts?.ready.then(requestMeasure).catch(() => {});
  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(requestMeasure);
    resizeObserver.observe(document.body);
  }

  requestMeasure();

  /* ----------------------------------------------------------------
     9. Anchor links: one offset source for every in-page jump
     ---------------------------------------------------------------- */
  if (lenis) {
    const activeLenis = lenis;
    document.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

      let url: URL;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        !url.hash
      ) {
        return;
      }

      const id = decodeURIComponent(url.hash.slice(1));
      if (id === 'main') return; // keep native skip-link focus behaviour
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      const targetTop = getDocumentTop(target);
      activeLenis.scrollTo(Math.max(0, targetTop - HEADER_OFFSET), { duration: 1.1 });
      if (window.location.hash !== url.hash) {
        history.pushState(null, '', url.hash);
      }
    });
  }
}
