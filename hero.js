(() => {
  const phrases = document.querySelectorAll('.hero-label p');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let timer;

  function nextPhrase() {
    phrases[index].setAttribute('aria-hidden', 'true');
    index = (index + 1) % phrases.length;
    showPhrase();
  }

  function showPhrase() {
    const phrase = phrases[index];
    const text = phrase.textContent;
    if (motion.matches) {
      phrase.textContent = text;
      phrase.removeAttribute('aria-hidden');
      timer = setTimeout(nextPhrase, 4000);
      return;
    }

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
      timer = setTimeout(nextPhrase, 2400);
    }

    tick();
  }

  function updateMotion() {
    clearTimeout(timer);
    if (motion.matches) {
      showPhrase();
    } else {
      phrases[index].setAttribute('aria-hidden', 'true');
      timer = setTimeout(showPhrase, 450);
    }
  }

  motion.addEventListener('change', updateMotion);
  updateMotion();
})();
