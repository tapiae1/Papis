/* ============================================================
   Papi's hero slideshow
   - Auto-advances every `data-interval` ms (set on <section class="hero">)
   - Arrows, dots, pause/play button
   - Keyboard: ← / → when the slideshow has focus
   - Swipe on phones
   - Pauses on hover, while focused, and when the tab is hidden
   - No autoplay for people who turned on "reduce motion"
   ============================================================ */
(function () {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const slides   = Array.from(hero.querySelectorAll('.hero__slide'));
  const dotsWrap = hero.querySelector('.hero__dots');
  const prevBtn  = hero.querySelector('.hero__arrow--prev');
  const nextBtn  = hero.querySelector('.hero__arrow--next');
  const pauseBtn = hero.querySelector('.hero__pause');

  const interval      = Number(hero.dataset.interval) || 6000;
  const fadeMs        = 900;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current      = slides.findIndex(s => s.classList.contains('is-active'));
  if (current < 0) current = 0;
  let timer        = null;
  let userPaused   = reducedMotion;   // pause button state
  let hoverPaused  = false;           // temporary pause (hover / focus / hidden tab)

  hero.style.setProperty('--interval', interval + 'ms');

  /* ---- Build one dot per slide ---- */
  const dots = slides.map((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'hero__dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    dot.addEventListener('click', () => { goTo(i); restart(); });
    dotsWrap.appendChild(dot);
    return dot;
  });

  /* ---- Show slide number `index` ---- */
  function goTo(index) {
    const next = (index + slides.length) % slides.length;   // wraps around both ways
    if (next === current) { render(); return; }

    const leaving = slides[current];
    leaving.classList.remove('is-active');
    leaving.classList.add('is-leaving');
    setTimeout(() => leaving.classList.remove('is-leaving'), fadeMs);

    current = next;
    render();
  }

  function render() {
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      // stop keyboard users tabbing into hidden slides' buttons
      slide.querySelectorAll('a, button').forEach(el => { el.tabIndex = active ? 0 : -1; });
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-selected', String(i === current)));
  }

  /* ---- Autoplay timer ---- */
  function isPaused() { return userPaused || hoverPaused; }

  function restart() {
    clearTimeout(timer);
    hero.classList.toggle('is-paused', isPaused());
    if (isPaused()) return;
    // re-trigger the dot progress animation from 0
    const active = dots[current];
    active.removeAttribute('aria-selected'); void active.offsetWidth; active.setAttribute('aria-selected', 'true');
    timer = setTimeout(() => { goTo(current + 1); restart(); }, interval);
  }

  /* ---- Controls ---- */
  prevBtn.addEventListener('click', () => { goTo(current - 1); restart(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); restart(); });

  pauseBtn.addEventListener('click', () => {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
    restart();
  });

  hero.addEventListener('mouseenter', () => { hoverPaused = true;  restart(); });
  hero.addEventListener('mouseleave', () => { hoverPaused = false; restart(); });
  hero.addEventListener('focusin',    () => { hoverPaused = true;  restart(); });
  hero.addEventListener('focusout',   e => {
    if (!hero.contains(e.relatedTarget)) { hoverPaused = false; restart(); }
  });
  document.addEventListener('visibilitychange', () => {
    hoverPaused = document.hidden; restart();
  });

  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goTo(current - 1); restart(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); restart(); }
  });

  /* ---- Swipe (phones/tablets) ---- */
  let touchX = null;
  hero.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
    touchX = null;
  });

  /* ---- Start ---- */
  if (userPaused) pauseBtn.setAttribute('aria-label', 'Play slideshow');
  render();
  restart();
})();
