const testimonials = document.querySelector('#testimonios');
const quotes = testimonials.querySelector('.testimonials-quotes');
const slides = [...quotes.querySelectorAll('.testimonial')];
const controls = testimonials.querySelector('.testimonials-controls');
const progress = controls.querySelector('.testimonials-progress');
const toggle = controls.querySelector('[data-testimonial-action="toggle"]');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const rotationDelay = 10000;

let currentGroup = 0;
let columns = 1;
let groupCount = slides.length;
let timer;
let playing = !motionPreference.matches;
let inView = false;
let hovering = false;
let focusPaused = false;

function showMessageGroup(group) {
  currentGroup = (group + groupCount) % groupCount;
  const start = Math.min(currentGroup * columns, slides.length - columns);

  slides.forEach((slide, index) => {
    const offset = (index - start) % columns;
    const column = (offset + columns) % columns + 1;
    const visible = index >= start && index < start + columns;
    slide.style.setProperty('--message-column', column);
    slide.setAttribute('aria-hidden', String(!visible));
  });
  [...progress.children].forEach((segment, index) => {
    segment.classList.toggle('is-current', index === currentGroup);
  });
}

function updateMessageLayout() {
  const nextColumns = Number(getComputedStyle(quotes).getPropertyValue('--message-columns'));
  if (nextColumns === columns && progress.childElementCount) return;

  const firstMessage = Math.min(currentGroup * columns, slides.length - columns);
  columns = nextColumns;
  groupCount = Math.ceil(slides.length / columns);
  const segments = Array.from({ length: groupCount }, () => document.createElement('span'));
  progress.replaceChildren(...segments);
  showMessageGroup(Math.floor(firstMessage / columns));
  scheduleRotation();
}

function scheduleRotation() {
  clearTimeout(timer);
  const rotating = playing && inView && !hovering && !focusPaused && !document.hidden;
  quotes.setAttribute('aria-live', playing && !focusPaused ? 'off' : 'polite');
  toggle.toggleAttribute('data-paused', !playing);
  toggle.setAttribute('aria-label', playing ? 'Pausar testimonios' : 'Reproducir testimonios');

  if (rotating) {
    timer = setTimeout(() => {
      showMessageGroup(currentGroup + 1);
      scheduleRotation();
    }, rotationDelay);
  }
}

controls.addEventListener('click', (event) => {
  const action = event.target.closest('button')?.dataset.testimonialAction;

  switch (action) {
    case 'previous':
    case 'next':
      playing = false;
      scheduleRotation();
      showMessageGroup(currentGroup + (action === 'next' ? 1 : -1));
      break;
    case 'toggle':
      playing = !playing;
      focusPaused = false;
      scheduleRotation();
      break;
  }
});

quotes.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  hovering = true;
  scheduleRotation();
});
quotes.addEventListener('pointerleave', () => {
  hovering = false;
  scheduleRotation();
});
testimonials.addEventListener('focusin', (event) => {
  if (testimonials.contains(event.relatedTarget)) return;
  focusPaused = true;
  scheduleRotation();
});
testimonials.addEventListener('focusout', (event) => {
  if (testimonials.contains(event.relatedTarget)) return;
  focusPaused = false;
  scheduleRotation();
});
motionPreference.addEventListener('change', (event) => {
  if (event.matches) playing = false;
  scheduleRotation();
});
document.addEventListener('visibilitychange', scheduleRotation);

updateMessageLayout();
testimonials.classList.add('is-enhanced');
controls.hidden = false;
new ResizeObserver(updateMessageLayout).observe(quotes);

new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= 0.5;
  testimonials.toggleAttribute('data-in-view', inView);
  scheduleRotation();
}, { threshold: 0.5 }).observe(testimonials);
