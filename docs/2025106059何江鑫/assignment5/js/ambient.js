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
  var bounds = { W: 0, H: 0 }, birds = [];
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = bounds.W = hero.clientWidth; H = bounds.H = hero.clientHeight;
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
    // 远飞的墨色飞鸟：三两只缓缓掠过纸面
    var bc = W < 640 ? 2 : 4;
    if (birds.length !== bc) {
      birds = [];
      for (var b = 0; b < bc; b++) {
        var goingRight = Math.random() < 0.5;
        birds.push({
          x: Math.random() * W,
          y: H * (0.08 + Math.random() * 0.32),
          s: 5.5 + Math.random() * 5,
          v: (0.18 + Math.random() * 0.26) * (goingRight ? 1 : -1),
          flap: 5 + Math.random() * 2,
          phase: Math.random() * Math.PI * 2
        });
      }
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
    // 墨色飞鸟：两笔翅膀，缓缓扇动
    ctx.strokeStyle = 'rgba(58,49,40,.34)';
    ctx.lineCap = 'round';
    for (var b = 0; b < birds.length; b++) {
      var bd = birds[b];
      bd.x += bd.v;
      if (bd.v > 0 && bd.x > W + 30) { bd.x = -30; bd.y = H * (0.08 + Math.random() * 0.32); }
      if (bd.v < 0 && bd.x < -30) { bd.x = W + 30; bd.y = H * (0.08 + Math.random() * 0.32); }
      var wing = Math.sin(t * bd.flap + bd.phase);
      var s = bd.s, dir = bd.v >= 0 ? 1 : -1;
      ctx.lineWidth = Math.max(1.1, s * 0.16);
      ctx.beginPath();
      ctx.moveTo(bd.x - s * dir, bd.y - wing * s * 0.55);
      ctx.quadraticCurveTo(bd.x - s * 0.4 * dir, bd.y - s * 0.28 - wing * s * 0.42, bd.x, bd.y);
      ctx.quadraticCurveTo(bd.x + s * 0.4 * dir, bd.y - s * 0.28 - wing * s * 0.42, bd.x + s * dir, bd.y - wing * s * 0.55);
      ctx.stroke();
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
