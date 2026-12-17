// Homepage only. Content stays visible if observation or animation is unavailable.
(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 800px)');
  const active = new Map();

  function reveal(el, x, y, delay, duration, opacity = 0) {
    if (reduced.matches || el.matches(':focus-within')) return;
    active.get(el)?.cancel();
    const animation = el.animate([
      {opacity, transform:'translate(' + x + 'px,' + y + 'px)'},
      {opacity:1, transform:'translate(0,0)'}
    ], {duration, delay, easing:'cubic-bezier(.2,.72,.2,1)', fill:'backwards'});
    active.set(el, animation);
    animation.onfinish = animation.oncancel = () => {
      if (active.get(el) === animation) active.delete(el);
    };
  }

  // Stagger only siblings entering together, so a single phone card never waits.
  const observer = new IntersectionObserver(entries => {
    const groups = new Map();
    for (const {target, isIntersecting, boundingClientRect} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (boundingClientRect.top < 0) continue;
      const parent = target.parentElement;
      const count = groups.get(parent) || 0;
      groups.set(parent, count + 1);
      const side = !narrow.matches && parent.matches('.pair, .finder, #contact .row');
      const x = side ? (target === parent.firstElementChild ? -32 : 32) : 0;
      reveal(target, x, side ? 0 : narrow.matches ? 18 : 28,
        Math.min(count, 3) * 95, side ? 650 : 550);
    }
  }, {rootMargin:'0px 0px 2px 0px'});

  const panels = document.querySelectorAll([
    '#about > *', '.finder > *', '#solutions', '.projects article', '#services .note',
    '#process .kicker', '#process h2', '.steps button', '.stage > *',
    '#products .row', '.catalog > a', '.delivery > *',
    '.faq > :first-child', '.faq details', '#contact .row > *'
  ].join(','));
  if (!reduced.matches) panels.forEach(panel => observer.observe(panel));
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    observer.disconnect();
    active.forEach(animation => animation.cancel());
  });
  // Tab or click through an entering panel without waiting for its animation.
  function finishPanel(event) {
    for (const [el, animation] of active) {
      if (el.contains(event.target)) animation.finish();
    }
  }
  document.addEventListener('focusin', finishPanel);
  document.addEventListener('pointerdown', finishPanel);

  // Animate the replacement only after the selected photo is available.
  document.querySelectorAll('.cover, .stage img, .delivery img').forEach(image => {
    let previous = image.getAttribute('src');
    image.addEventListener('load', () => {
      const src = image.getAttribute('src');
      if (previous === src) return;
      previous = src;
      reveal(image, 0, 6, 0, 380, .55);
    });
  });
  document.querySelector('#sector').addEventListener('change', () => {
    reveal(document.querySelector('.finder [aria-live]'), 0, 8, 0, 320, .4);
  });
  document.querySelectorAll('.steps button').forEach(button => {
    button.addEventListener('click', () => reveal(document.querySelector('.stage > div'), 0, 10, 0, 340, .35));
  });
})();
