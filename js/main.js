// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const links  = document.getElementById('nav-links');

if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  });

  // Close on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
    });
  });
}

// Footer year
document.querySelectorAll('#yr').forEach(el => el.textContent = new Date().getFullYear());

// Services filter
const filterBtns = document.querySelectorAll('[data-filter]');
if (filterBtns.length) {
  const blocks = document.querySelectorAll('.services-block');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
      const target = btn.dataset.filter;
      blocks.forEach(block => {
        block.style.display = (target === 'all' || block.id === target) ? '' : 'none';
      });
    });
  });
}

// Client logos: phones have no hover, so a tap shows the name (and pauses the scroll) until the next tap
const clientLogos = document.querySelectorAll('.client-logo');
if (clientLogos.length) {
  document.addEventListener('click', e => {
    const hit = e.target.closest('.client-logo');
    clientLogos.forEach(el => { if (el !== hit) el.classList.remove('is-active'); });
    if (hit) hit.classList.toggle('is-active');
  });
}

// Client logos: drift slowly, but people can swipe, drag or trackpad-scroll the strip themselves.
// The track holds two identical copies, so wrapping by half its width is seamless.
const marquee = document.querySelector('.marquee');
if (marquee && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const SPEED = 40;            // px per second
  const IDLE = 2500;           // ms after the last touch/drag/scroll before drifting again
  let pos = 0, last = 0, lastSet = 0, resumeAt = 0, mouseOver = false;
  let drag = null, dragged = false;

  const userMoved = () => { resumeAt = performance.now() + IDLE; };
  const paused = () => mouseOver || drag || performance.now() < resumeAt ||
    marquee.querySelector('.is-active') || marquee.contains(document.activeElement);

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const half = marquee.scrollWidth / 2;
    if (paused()) {
      pos = marquee.scrollLeft;
    } else {
      pos += SPEED * dt;
      if (pos >= half) pos -= half;
      if (pos < 0) pos += half;
      marquee.scrollLeft = pos;
      lastSet = marquee.scrollLeft;
    }
    requestAnimationFrame(tick);
  }

  // anything that moves the strip other than tick() is the visitor
  marquee.addEventListener('scroll', () => { if (Math.abs(marquee.scrollLeft - lastSet) > 2) userMoved(); }, { passive: true });
  marquee.addEventListener('touchstart', userMoved, { passive: true });
  marquee.addEventListener('wheel', userMoved, { passive: true });
  marquee.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mouseOver = true; });
  marquee.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mouseOver = false; });

  // mouse drag (touch scrolls natively)
  marquee.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: marquee.scrollLeft };
    dragged = false;
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) { dragged = true; marquee.classList.add('is-dragging'); }
    if (dragged) marquee.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    drag = null;
    marquee.classList.remove('is-dragging');
    userMoved();
  });
  // a drag is not a tap: don't let it toggle a logo's name
  marquee.addEventListener('click', e => { if (dragged) { e.stopPropagation(); dragged = false; } }, true);

  requestAnimationFrame(t => { last = t; requestAnimationFrame(tick); });
}
