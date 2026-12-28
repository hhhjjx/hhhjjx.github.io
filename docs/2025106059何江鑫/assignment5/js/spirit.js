/* ============================================================
   纸上灵趣 · 让手绘纸面"活"起来
   1. 流萤：纸背缓缓游走的暖金光点，会被指针惊动
   2. 墨涟漪：点击处晕开一圈朱砂墨痕
   3. 小墨灵：一只跟着指针走的墨滴精灵（眨眼 / 打盹 / 点击时蹦一下）
   全部轻量原生实现，尊重 prefers-reduced-motion，触屏设备不启用精灵
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ============================================================
     1 + 2. 流萤与墨涟漪（固定在页面底层的一张透明画布）
     ============================================================ */
  var cv = document.createElement('canvas');
  cv.className = 'spirit-canvas';
  cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var ctx = cv.getContext('2d');

  var W = 0, H = 0, dpr = 1;
  var flies = [], ripples = [];
  var px = -9999, py = -9999; // 指针位置（视口坐标）

  function makeGlow(rgb) {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(' + rgb + ',1)');
    grd.addColorStop(0.22, 'rgba(' + rgb + ',.6)');
    grd.addColorStop(0.55, 'rgba(' + rgb + ',.16)');
    grd.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return c;
  }
  var goldGlow = makeGlow('238,192,98');
  var sealGlow = makeGlow('198,100,74');

  function newFly(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 20,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.1 - Math.random() * 0.26,
      size: 12 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.1,
      seal: Math.random() < 0.28
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = W < 700 ? 12 : 26;
    if (flies.length !== count) {
      flies = [];
      for (var i = 0; i < count; i++) flies.push(newFly(true));
    }
  }
  resize();
  window.addEventListener('resize', resize);

  /* 指针 / 触摸 -> 惊动流萤、留下墨涟漪 */
  window.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
  window.addEventListener('pointerdown', function (e) {
    px = e.clientX; py = e.clientY;
    if (!e.isPrimary && e.pointerType !== 'mouse') return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 4, max: 46 + Math.random() * 26, a: 1, delay: 0 });
    // 第二圈稍后跟上，像墨在纸上慢慢洇开
    ripples.push({ x: e.clientX, y: e.clientY, r: 2, max: 26 + Math.random() * 16, a: 0.7, delay: 0.035 });
    if (ripples.length > 14) ripples.splice(0, ripples.length - 14);
  }, { passive: true });
  window.addEventListener('pointerleave', function () { px = -9999; py = -9999; }, { passive: true });

  var t = 0, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = (now - last) / 1000;
    last = now;
    if (dt > 0.1) dt = 0.1;
    t += dt;

    ctx.clearRect(0, 0, W, H);

    /* 流萤 */
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < flies.length; i++) {
      var f = flies[i];
      // 轻摆游走：一点正弦漂移 + 缓慢上升
      f.x += (f.vx + Math.sin(t * 0.5 + f.phase) * 0.2) * dt * 60;
      f.y += (f.vy + Math.cos(t * 0.42 + f.phase) * 0.09) * dt * 60;
      // 被指针轻轻惊动，向旁边让开
      if (fine) {
        var dx = f.x - px, dy = f.y - py, d2 = dx * dx + dy * dy;
        if (d2 < 14000 && d2 > 1) {
          var d = Math.sqrt(d2), k = (1 - d / 118) * 1.15 * dt * 60;
          f.x += (dx / d) * k;
          f.y += (dy / d) * k;
        }
      }
      if (f.y < -30) { f.y = H + 20; f.x = Math.random() * W; }
      if (f.x < -30) f.x = W + 20; else if (f.x > W + 30) f.x = -20;

      var tw = Math.pow(0.5 + 0.5 * Math.sin(t * f.speed * 1.6 + f.phase), 2);
      var alpha = (0.22 + 0.6 * tw) * (f.seal ? 0.62 : 0.85);
      var s = f.size * (0.72 + 0.4 * tw);
      ctx.globalAlpha = alpha;
      ctx.drawImage(f.seal ? sealGlow : goldGlow, f.x - s / 2, f.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    /* 墨涟漪 */
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      if (rp.delay > 0) { rp.delay -= dt; continue; }
      rp.r += (rp.max - rp.r) * Math.min(1, dt * 9);
      rp.a *= Math.pow(0.06, dt); // 指数衰减，帧率无关
      if (rp.a < 0.025) { ripples.splice(r, 1); continue; }
      ctx.strokeStyle = 'rgba(178,58,46,' + (rp.a * 0.5) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  requestAnimationFrame(frame);

  /* ============================================================
     3. 小墨灵：跟着指针的墨滴精灵
     ============================================================ */
  if (!fine) return;

  var sprite = document.createElement('div');
  sprite.className = 'ink-spirit';
  sprite.setAttribute('aria-hidden', 'true');
  sprite.innerHTML =
    '<svg viewBox="0 0 56 48" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="inkBodyGrad" cx="38%" cy="30%" r="80%">' +
          '<stop offset="0" stop-color="#58493c"/>' +
          '<stop offset=".55" stop-color="#3a3128"/>' +
          '<stop offset="1" stop-color="#241d17"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<path d="M23 25 C13 23 6 25 1 32 C8 31 15 32 22 37 Z" fill="#3a3128" opacity=".5"/>' +
      '<ellipse cx="34" cy="25" rx="15" ry="13.5" fill="url(#inkBodyGrad)"/>' +
      '<ellipse cx="28.5" cy="17.5" rx="6" ry="3.4" fill="#ffffff" opacity=".14" transform="rotate(-24 28.5 17.5)"/>' +
      '<circle cx="34" cy="14.6" r="2.1" fill="#B23A2E"/>' +
      '<g class="is-eyes">' +
        '<circle cx="29" cy="22" r="3.7" fill="#F4EDE0"/>' +
        '<circle cx="39.2" cy="22" r="3.7" fill="#F4EDE0"/>' +
        '<circle cx="30.5" cy="22.7" r="1.8" fill="#241d17"/>' +
        '<circle cx="40.7" cy="22.7" r="1.8" fill="#241d17"/>' +
      '</g>' +
    '</svg>';
  document.body.appendChild(sprite);

  var sx = window.innerWidth / 2, sy = window.innerHeight / 2;
  var tx = sx, ty = sy, vx = 0, dir = 1;
  var seen = false, lastMove = performance.now(), asleep = false;
  var OFF_X = 18, OFF_Y = 16;

  window.addEventListener('pointermove', function (e) {
    tx = e.clientX + OFF_X;
    ty = e.clientY + OFF_Y;
    if (!seen) {
      seen = true;
      sx = tx; sy = ty;
      sprite.classList.add('awake');
    }
    lastMove = performance.now();
    if (asleep) { asleep = false; sprite.classList.remove('sleep'); }
  }, { passive: true });

  window.addEventListener('pointerdown', function () {
    if (!seen) return;
    sprite.classList.remove('hop');
    void sprite.offsetWidth; // 重启动画
    sprite.classList.add('hop');
    window.setTimeout(function () { sprite.classList.remove('hop'); }, 420);
  }, { passive: true });

  window.addEventListener('pointerleave', function () { lastMove = 0; }, { passive: true });

  var sLast = performance.now();
  function spiritTick(now) {
    requestAnimationFrame(spiritTick);
    var dt = (now - sLast) / 1000;
    sLast = now;
    if (dt > 0.1) dt = 0.1;
    if (!seen) return;

    var k = Math.min(1, dt * 6.5);
    var nx = sx + (tx - sx) * k;
    var ny = sy + (ty - sy) * k;
    vx = nx - sx;
    sx = nx; sy = ny;

    // 朝移动方向翻转；速度越快微微前倾
    if (vx > 0.35) dir = 1; else if (vx < -0.35) dir = -1;
    var rot = Math.max(-14, Math.min(14, vx * 2.2));

    // 闲着 5 秒就打盹，指针一动立刻醒
    if (!asleep && now - lastMove > 5000) {
      asleep = true;
      sprite.classList.add('sleep');
    }
    var bob = asleep ? Math.sin(now / 900) * 1.2 : Math.sin(now / 420) * 1.6;

    sprite.style.transform =
      'translate3d(' + (sx - 16).toFixed(1) + 'px,' + (sy - 15 + bob).toFixed(1) + 'px,0) rotate(' +
      rot.toFixed(1) + 'deg) scaleX(' + dir + ')';
  }
  requestAnimationFrame(spiritTick);
})();
