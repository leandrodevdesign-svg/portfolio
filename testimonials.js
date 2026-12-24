const testimonials = document.querySelector('#testimonios');
const quotes = testimonials.querySelector('.testimonials-quotes');
const slides = [...quotes.querySelectorAll('.testimonial')];
const controls = testimonials.querySelector('.testimonials-controls');
const progress = controls.querySelector('.testimonials-progress');
const rotationDelay = 10000;

let currentGroup = 0;
let columns = 1;
let groupCount = slides.length;
let timer;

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
  if (document.hidden) return;
  timer = setTimeout(() => {
    showMessageGroup(currentGroup + 1);
    scheduleRotation();
  }, rotationDelay);
}

controls.addEventListener('click', (event) => {
  const action = event.target.closest('button')?.dataset.testimonialAction;
  if (action !== 'previous' && action !== 'next') return;
  showMessageGroup(currentGroup + (action === 'next' ? 1 : -1));
  scheduleRotation();
});

document.addEventListener('visibilitychange', scheduleRotation);

updateMessageLayout();
testimonials.classList.add('is-enhanced');
controls.hidden = false;
new ResizeObserver(updateMessageLayout).observe(quotes);

new IntersectionObserver(([entry]) => {
  testimonials.toggleAttribute('data-in-view', entry.isIntersecting);
}).observe(testimonials);
