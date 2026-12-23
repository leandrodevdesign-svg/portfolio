{
  const preview = document.querySelector('.floating-preview');
  const button = preview.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  let visible = false;

  function updatePreview() {
    preview.classList.toggle('is-playing', playing && visible);
    button.textContent = playing ? 'Pausar giro' : 'Activar giro';
  }

  button.hidden = false;
  button.addEventListener('click', () => {
    playing = !playing;
    updatePreview();
  });
  reduced.addEventListener('change', () => {
    playing = !reduced.matches;
    updatePreview();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePreview();
  }).observe(preview);
}
