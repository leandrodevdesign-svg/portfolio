(() => {
  const phrases = document.querySelectorAll('.hero-label p');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let timer;

  function typePhrase() {
    const phrase = phrases[index];
    const text = phrase.textContent;
    const typed = document.createElement('span');
    const pending = document.createElement('span');
    typed.className = 'typing';
    pending.className = 'pending';
    // Reserve the full sentence so words stay on their final lines as they appear.
    pending.textContent = text;
    phrase.replaceChildren(typed, pending);
    phrase.removeAttribute('aria-hidden');
    let length = 0;

    function tick() {
      length++;
      typed.textContent = text.slice(0, length);
      pending.textContent = text.slice(length);
      if (length < text.length) {
        timer = setTimeout(tick, 48);
        return;
      }

      phrase.textContent = text;
      timer = setTimeout(() => {
        phrase.setAttribute('aria-hidden', 'true');
        index = (index + 1) % phrases.length;
        typePhrase();
      }, 2400);
    }

    tick();
  }

  function updateMotion() {
    clearTimeout(timer);
    const phrase = phrases[index];
    if (motion.matches) {
      phrase.textContent = phrase.textContent;
      phrase.removeAttribute('aria-hidden');
    } else {
      phrase.setAttribute('aria-hidden', 'true');
      timer = setTimeout(typePhrase, 450);
    }
  }

  motion.addEventListener('change', updateMotion);
  updateMotion();
})();
