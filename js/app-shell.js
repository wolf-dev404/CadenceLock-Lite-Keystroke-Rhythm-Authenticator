(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressTarget = document.getElementById('appProgress');
  const cursor = document.getElementById('appCursor');
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  let scrollQueued = false;

  function updateProgress() {
    scrollQueued = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    root.style.setProperty('--app-progress', ratio.toFixed(4));
  }

  function queueProgress() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateProgress);
  }

  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);
  updateProgress();

  if (cursor && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (event) => {
      root.style.setProperty('--app-pointer-x', `${event.clientX}px`);
      root.style.setProperty('--app-pointer-y', `${event.clientY}px`);
      cursor.style.opacity = '0.4';
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      cursor.style.opacity = '0';
    });
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
})();
