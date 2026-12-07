// Animations légères : apparition au défilement, lignes du terminal, réseau de points en fond.
// Tout est désactivé si l'utilisateur préfère réduire les animations.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; // contenu statique, déjà lisible sans JS
  root.classList.add('js');

  // Apparition des blocs au défilement
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal, .step').forEach((el) => io.observe(el));

  // Lignes du terminal, une par une
  document.querySelectorAll('.term__body li').forEach((li, i) => {
    setTimeout(() => li.classList.add('on'), 350 + i * 260);
  });

  // Réseau de points (canvas 2D, pas de bibliothèque)
  const cv = document.querySelector('.hero__bg');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let w = 0, h = 0, pts = [], raf = 0, visible = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function size() {
    const r = cv.getBoundingClientRect();
    w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    const max = 130;
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < max) {
          ctx.strokeStyle = `rgba(34,197,94,${(1 - d / max) * 0.35})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(34,197,94,.8)';
    for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    raf = visible ? requestAnimationFrame(frame) : 0;
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(cv);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  });
  let t;
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(size, 150); });
  size();
  raf = requestAnimationFrame(frame);
})();
