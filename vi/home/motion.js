// Each row is a single animation target, independent of child heights and scroll speed.
(() => {
  if (!window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rows = document.querySelectorAll([
    '#about', '.finder', '#solutions', '.projects', '.process-heading', '.stage',
    '#products .row', '.catalog', '.delivery', '.faq', '#contact .row'
  ].join(','));

  function show(row, animate) {
    observer.unobserve(row);
    row.classList.remove('await-row');
    if (!animate || reduced.matches || row.matches(':focus-within')) return;
    row.classList.add('enter-row');
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      // Skip the entrance when a deep link or fast scroll lands inside a row.
      show(entry.target, entry.boundingClientRect.top > 0);
    }
  }, {rootMargin:'0px 0px -6% 0px'});

  if (!reduced.matches) {
    for (const row of rows) {
      if (row.getBoundingClientRect().top < innerHeight) continue;
      observer.observe(row);
      row.classList.add('await-row');
    }
  }

  function finishRow(event) {
    const row = event.target.closest('.await-row,.enter-row');
    if (!row) return;
    show(row, false);
    row.classList.remove('enter-row');
  }
  document.addEventListener('focusin', finishRow);
  document.addEventListener('pointerdown', finishRow);
  document.addEventListener('animationend', event => {
    if (event.animationName === 'rise') event.target.classList.remove('enter-row');
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    observer.disconnect();
    rows.forEach(row => row.classList.remove('await-row', 'enter-row'));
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
