// Hero background (Dark Reckoning): drifting vessel-like curves; a tip (orange) travels along one of them while the robot's
// dead-reckoned estimate (teal ring) drifts away; every ~2 s an X-ray frame (blue pulse) snaps the estimate back.
(function () {
  const cv = document.getElementById('hero-canvas'); if (!cv) return;
  const cx = cv.getContext('2d'); const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1;
  function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  window.addEventListener('resize', size); size();
  const N = 9, curves = [];
  for (let i = 0; i < N; i++) curves.push({ y: 0.12 + 0.78 * i / (N - 1), a: 0.04 + 0.05 * Math.random(), k: 1.2 + 1.6 * Math.random(), w: 0.05 + 0.08 * Math.random(), p: 6.28 * Math.random(), b: 0.015 + 0.02 * Math.random() });
  const main = curves[N - 2]; main.a = 0.035; main.b = 0.012;  // keep the tip below the title and buttons
  const yAt = (c, x, t) => H * (c.y + c.a * Math.sin(c.k * 6.28 * x / Math.max(W, 1) + c.w * t + c.p) + c.b * Math.sin(2.7 * c.k * 6.28 * x / Math.max(W, 1) - 0.6 * c.w * t));
  let t0 = performance.now(), lastFlash = 0, estOff = 0, estLat = 0, pulses = [];
  function frame(now) {
    const t = (now - t0) / 1000; cx.clearRect(0, 0, W, H);
    for (const c of curves) {
      cx.beginPath();
      for (let x = -10; x <= W + 10; x += 12) { const y = yAt(c, x, t); x < 0 ? cx.moveTo(x, y) : cx.lineTo(x, y); }
      cx.strokeStyle = c === main ? 'rgba(160,200,255,0.30)' : 'rgba(160,200,255,0.10)'; cx.lineWidth = c === main ? 2 : 1.2; cx.stroke();
    }
    const period = 14, u = (t % period) / period, x = -20 + u * (W + 40), y = yAt(main, x, t);
    if (t - lastFlash > 2.0) { lastFlash = t; estOff = 0; estLat = 0; pulses.push({ x, y, t }); }
    const age = t - lastFlash; estOff = 28 * age * age; estLat = 14 * Math.sin(3.1 * age) * age;
    const ex = x - estOff, ey = yAt(main, ex, t) + estLat;
    pulses = pulses.filter(p => t - p.t < 1.4);
    for (const p of pulses) { const a = t - p.t, r = 10 + 160 * a; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 6.283); cx.strokeStyle = `rgba(159,208,255,${0.55 * (1 - a / 1.4)})`; cx.lineWidth = 2; cx.stroke(); }
    // wire trail behind the tip
    cx.beginPath(); for (let xx = Math.max(-20, x - 260); xx <= x; xx += 6) { const yy = yAt(main, xx, t); xx === Math.max(-20, x - 260) ? cx.moveTo(xx, yy) : cx.lineTo(xx, yy); }
    cx.strokeStyle = 'rgba(244,114,48,0.55)'; cx.lineWidth = 3; cx.stroke();
    cx.beginPath(); cx.arc(x, y, 5.5, 0, 6.283); cx.fillStyle = '#f47230'; cx.fill();
    cx.beginPath(); cx.arc(ex, ey, 8, 0, 6.283); cx.strokeStyle = '#3ddbb6'; cx.lineWidth = 2; cx.stroke();
    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // reveal-on-scroll for figures and cards
  const els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
})();
