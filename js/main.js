/* ============================================================
   audinrg — about me
   - canvas stars (twinkle) + snow (falling)
   - pointer parallax on the forest layers
   ============================================================ */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Canvas: stars + snow ---------------- */

  const starsCanvas = document.getElementById('stars-canvas');
  const snowCanvas  = document.getElementById('snow-canvas');
  const starsCtx = starsCanvas ? starsCanvas.getContext('2d') : null;
  const snowCtx  = snowCanvas  ? snowCanvas.getContext('2d')  : null;

  let width = 0;
  let height = 0;
  let stars = [];
  let flakes = [];

  function sizeCanvas(canvas, ctx, dpr) {
    canvas.width  = Math.max(1, Math.floor(width  * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width  = width  + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed() {
    const starCount = Math.round((width * height) / 12000);
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      r: 0.3 + Math.random() * 1.25,
      base: 0.2 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.4
    }));

    const flakeCount = Math.round((width * height) / 20000);
    flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.7,
      speed: 14 + Math.random() * 30,
      drift: (Math.random() - 0.5) * 10,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.5
    }));
  }

  function drawStars(t) {
    starsCtx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const twinkle = reduceMotion ? 1 : 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
      const alpha = Math.min(1, s.base * twinkle);
      starsCtx.beginPath();
      starsCtx.fillStyle = `rgba(214, 238, 255, ${alpha.toFixed(3)})`;
      starsCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      starsCtx.fill();
    }
  }

  function drawSnow(dt, t, staticFrame = false) {
    snowCtx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      if (!staticFrame) {
        f.y += f.speed * dt;
        f.x += (f.drift + Math.sin(t * 0.6 + f.phase) * 9) * dt;
        if (f.y > height + 6) { f.y = -6; f.x = Math.random() * width; }
        if (f.x < -6) f.x = width + 6;
        else if (f.x > width + 6) f.x = -6;
      }
      snowCtx.beginPath();
      snowCtx.fillStyle = `rgba(228, 242, 255, ${f.alpha.toFixed(3)})`;
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }
  }

  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;
    drawStars(t);
    drawSnow(dt, t);
    requestAnimationFrame(frame);
  }

  function resize() {
    if (!starsCtx || !snowCtx) return;
    width  = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sizeCanvas(starsCanvas, starsCtx, dpr);
    sizeCanvas(snowCanvas, snowCtx, dpr);
    seed();
    if (reduceMotion) {
      drawStars(0);
      drawSnow(0, 0, true);
    }
  }

  if (starsCtx && snowCtx) {
    resize();
    window.addEventListener('resize', resize);
    if (!reduceMotion) {
      requestAnimationFrame((now) => {
        last = now;
        requestAnimationFrame(frame);
      });
    }
  }

  /* ---------------- Pointer parallax on forest layers ---------------- */

  const depthEls = Array.from(document.querySelectorAll('[data-depth]'));

  if (depthEls.length && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    let raf = 0;
    let targetX = 0;
    let targetY = 0;

    const apply = () => {
      raf = 0;
      for (const el of depthEls) {
        const depth = parseFloat(el.dataset.depth) || 0;
        el.style.setProperty('--px', (targetX * depth).toFixed(2) + 'px');
        el.style.setProperty('--py', (targetY * depth * 0.45).toFixed(2) + 'px');
      }
    };

    window.addEventListener('pointermove', (e) => {
      targetX = -((e.clientX / window.innerWidth) - 0.5);
      targetY = -((e.clientY / window.innerHeight) - 0.5);
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }
})();
