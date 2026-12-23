const page = document.documentElement;
const chapters = Array.from(document.querySelectorAll('[data-section-theme]'));
let queuedFrame = 0;

function updateTheme() {
  queuedFrame = 0;
  // Switch when the next chapter reaches the reading area.
  const readingLine = window.innerHeight * 0.34;
  let activeChapter = chapters[0];

  for (const chapter of chapters) {
    if (chapter.getBoundingClientRect().top > readingLine) break;
    activeChapter = chapter;
  }

  const theme = activeChapter.dataset.sectionTheme;
  if (page.dataset.theme !== theme) page.dataset.theme = theme;
}

function scheduleTheme() {
  if (!queuedFrame) queuedFrame = requestAnimationFrame(updateTheme);
}

window.addEventListener('scroll', scheduleTheme, { passive: true });
window.addEventListener('resize', scheduleTheme);
window.addEventListener('pageshow', scheduleTheme);
new ResizeObserver(scheduleTheme).observe(document.querySelector('main'));
updateTheme();
