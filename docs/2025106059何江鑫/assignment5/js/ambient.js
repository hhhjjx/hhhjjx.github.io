/* ============================================================
   主页交互渲染 · 鼠标视差 / 漂浮星屑 / 卡片微倾斜
   轻量、尊重 prefers-reduced-motion，移动端自动降级
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  var hero = document.querySelector('.hero');
  if (!hero) return;

  /* ---------- 1. Hero 鼠标视差 ---------- */
  var parallaxEls = [];
  hero.querySelectorAll('.doodle.star, .paw, .polaroid').forEach(function (el) {
    var depth = el.classList.contains('polaroid') ? 10 : (el.classList.contains('paw') ? 16 : 22);
    parallaxEls.push({ el: el, depth: depth, base: el.style.transform || '' });
  });
  var mx = 0, my = 0, tx = 0, ty = 0;
  hero.addEventListener('mousemove', function (e) {
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  hero.addEventListener('mouseleave', function () { tx = 0; ty = 0; });
  function parallaxTick() {
    mx += (tx - mx) * 0.08;
    my += (ty - my) * 0.08;
    parallaxEls.forEach(function (p) {
      var dx = (-mx * p.depth).toFixed(2), dy = (-my * p.depth).toFixed(2);
      p.el.style.translate = dx + 'px ' + dy + 'px';
    });
    requestAnimationFrame(parallaxTick);
  }
  if (parallaxEls.length) requestAnimationFrame(parallaxTick);

  /* ---------- 2. Hero 漂浮星屑 Canvas ---------- */
  var cv = document.createElement('canvas');
  cv.className = 'ambient-stars';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, particles = [];
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = W < 640 ? 18 : 34;
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.08 - Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        gold: Math.random() < 0.45
      });
    }
  }
  resize();
  window.addEventListener('resize', resize);

  function drawStar(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 - Math.PI / 2;
      var rad = i % 2 === 0 ? r : r * 0.4;
      var px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  var t = 0;
  function starTick() {
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx + mx * 0.25;
      p.y += p.vy + my * 0.15;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      var alpha = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 1.6 + p.phase));
      ctx.fillStyle = p.gold ? 'rgba(201,150,47,' + alpha + ')' : 'rgba(178,58,46,' + (alpha * 0.8) + ')';
      drawStar(p.x, p.y, p.r * 1.9, t * 0.3 + p.phase);
    }
    requestAnimationFrame(starTick);
  }
  requestAnimationFrame(starTick);

  /* ---------- 3. 技能卡 3D 微倾斜 ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.skill-group').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(700px) rotateY(' + (px * 6).toFixed(2) + 'deg) rotateX(' + (-py * 6).toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });
  }
})();
