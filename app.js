(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Footer year
  const y = document.getElementById('y');
  if (y) y.textContent = String(new Date().getFullYear());

  // Active nav (works even if you forget to set .active)
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  $$('header nav a').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (!href || href.startsWith('http') || href.startsWith('mailto:')) return;
    a.classList.toggle('active', href === path);
  });

  // Header scroll state + progress bar
  const header = $('.header');
  const progress = $('.progress');
  const onScroll = () => {
    const sc = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-scrolled', sc > 8);

    if (progress) {
      const h = document.documentElement;
      const max = Math.max(1, h.scrollHeight - h.clientHeight);
      const pct = Math.min(1, sc / max);
      progress.style.width = `${pct * 100}%`;
    }

    const toTop = $('.to-top');
    if (toTop) toTop.classList.toggle('is-visible', sc > 420);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Back to top
  const toTop = $('.to-top');
  if (toTop) {
    toTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // On-scroll reveal (simple + clean)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = ['section', '.card', '.job', '.section-title', '.columns > *', '.timeline > *'];
  const targets = revealTargets.flatMap(sel => $$(sel)).filter(el => !el.classList.contains('no-reveal'));
  targets.forEach(el => el.classList.add('reveal'));

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    targets.forEach(el => io.observe(el));
  } else {
    targets.forEach(el => el.classList.add('is-in'));
  }

  // Projects filters (only runs if present)
  const filters = $('.filters');
  const cards = $$('.card[data-tags]');
  if (filters && cards.length) {
    const chips = $$('.chip', filters);

    const setActive = (chip) => {
      chips.forEach(c => c.classList.toggle('is-active', c === chip));
    };

    const apply = (tag) => {
      const t = String(tag || 'all').toLowerCase();
      cards.forEach(card => {
        const tags = (card.getAttribute('data-tags') || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
        const show = t === 'all' || tags.includes(t);
        card.style.display = show ? '' : 'none';
      });
    };

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        setActive(chip);
        apply(chip.getAttribute('data-filter'));
      });
    });

    // Default
    const initial = chips.find(c => c.classList.contains('is-active')) || chips[0];
    if (initial) apply(initial.getAttribute('data-filter'));
  }
})();
