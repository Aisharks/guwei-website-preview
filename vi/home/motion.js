// Each row is a single animation target, independent of child heights and scroll speed.
(() => {
  if (!window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rows = document.querySelectorAll([
    '#about', '.finder', '#solutions', '.projects', '.process-heading', '.stage',
    '#products .row', '.catalog', '.delivery', '.faq', '#contact .row'
  ].join(','));

  // Re-arm only after the entire row leaves the viewport. The inset for
  // entering is larger than the 18px rise, so the motion cannot retrigger itself.
  const enter = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || reduced.matches || !target.classList.contains('await-row')) continue;
      target.classList.remove('await-row');
      if (!target.matches(':focus-within')) target.classList.add('enter-row');
    }
  }, {rootMargin:'-48px 0px -28px 0px'});
  const exit = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio > 0 || reduced.matches) continue;
      target.classList.remove('enter-row');
      target.classList.add('await-row');
    }
  }, {threshold:[0, 0.001]});

  const hero = document.querySelector('.hero');
  const photo = hero.querySelector('.aerial');
  let away = false;
  function checkTop() {
    // Keep small trackpad movements and mobile bounce from restarting the intro.
    if (scrollY > 110) {
      away = true;
    } else if (away && scrollY <= 32) {
      away = false;
      // A fast round trip can interrupt the previous zoom. Start from its
      // current crop and restart both tracks together, even within 4.8 seconds.
      const crop = getComputedStyle(photo).transform;
      hero.classList.remove('opening', 'returning');
      void photo.offsetWidth;
      photo.style.setProperty('--start-crop', crop);
      hero.classList.add('returning');
    }
  }

  function syncMotion() {
    enter.disconnect();
    exit.disconnect();
    window.removeEventListener('scroll', checkTop);
    away = false;
    for (const row of rows) {
      row.classList.remove('await-row', 'enter-row');
      if (reduced.matches) continue;
      const rect = row.getBoundingClientRect();
      if (rect.top >= innerHeight || rect.bottom <= 0) row.classList.add('await-row');
      enter.observe(row);
      exit.observe(row);
    }
    if (reduced.matches) {
      hero.classList.remove('opening', 'returning');
      return;
    }
    checkTop();
    window.addEventListener('scroll', checkTop, {passive:true});
  }
  syncMotion();
  reduced.addEventListener('change', syncMotion);

  function finishRow(event) {
    event.target.closest('.await-row,.enter-row')?.classList.remove('await-row','enter-row');
  }
  document.addEventListener('focusin', finishRow);
  document.addEventListener('pointerdown', finishRow);
  document.addEventListener('animationend', event => {
    if (event.animationName === 'rise') event.target.classList.remove('enter-row');
    if (event.animationName === 'return-photo') hero.classList.remove('returning');
  });

  // User-driven changes fade in place, so adjacent text and photos stay aligned.
  function refresh(panel) {
    if (reduced.matches || !panel.animate || panel.closest('.enter-row')) return;
    panel.getAnimations().filter(a => a.id === 'content-change').forEach(a => a.cancel());
    panel.animate([{opacity: .55}, {opacity: 1}], {
      id:'content-change', duration:260, easing:'ease-out'
    });
  }
  document.querySelectorAll('.cover, .delivery img').forEach(image => {
    let previous = image.getAttribute('src');
    image.addEventListener('load', () => {
      const src = image.getAttribute('src');
      if (previous === src) return;
      previous = src;
      refresh(image);
    });
  });
  document.querySelector('#sector').addEventListener('change', () => {
    refresh(document.querySelector('.finder [aria-live]'));
  });
  document.querySelector('.steps').addEventListener('click', event => {
    if (event.target.closest('button')) refresh(document.querySelector('.stage'));
  });
})();
