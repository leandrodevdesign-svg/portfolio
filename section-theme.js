const page = document.documentElement;
const chapters = Array.from(document.querySelectorAll('[data-section-theme]'));
const siteHeader = document.querySelector('.site-header');
const sectionLinks = [...siteHeader.querySelectorAll('nav a[href^="#"]')].map(link => ({
  link,
  section: document.querySelector(link.hash)
}));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollOrigin = window.scrollY;
let queuedFrame = 0;

function updateHeader(activeChapter) {
  const y = Math.max(0, window.scrollY);
  siteHeader.toggleAttribute('data-scrolled', y > 4);

  // Accumulate small wheel and touch movements before switching direction.
  const delta = y - scrollOrigin;
  if (y < 96 || reducedMotion.matches || siteHeader.matches(':focus-within')) {
    siteHeader.removeAttribute('data-hidden');
    scrollOrigin = y;
  } else if (delta > 36 || delta < -10) {
    siteHeader.toggleAttribute('data-hidden', delta > 0);
    scrollOrigin = y;
  }

  for (const { link, section } of sectionLinks) {
    if (section.contains(activeChapter)) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function updateTheme() {
  queuedFrame = 0;
  // Switch when the next chapter reaches the reading area.
  const readingLine = window.innerHeight * 0.34;
  let activeChapter = chapters[0];

  for (const chapter of chapters) {
    if (chapter.getBoundingClientRect().top > readingLine) break;
    activeChapter = chapter;
  }

  updateHeader(activeChapter);
  const theme = activeChapter.dataset.sectionTheme;
  if (page.dataset.theme !== theme) page.dataset.theme = theme;
}

function scheduleTheme() {
  if (!queuedFrame) queuedFrame = requestAnimationFrame(updateTheme);
}

reducedMotion.addEventListener('change', scheduleTheme);
siteHeader.addEventListener('focusin', scheduleTheme);
window.addEventListener('scroll', scheduleTheme, { passive: true });
window.addEventListener('resize', scheduleTheme);
window.addEventListener('pageshow', scheduleTheme);
new ResizeObserver(scheduleTheme).observe(document.querySelector('main'));
updateTheme();
