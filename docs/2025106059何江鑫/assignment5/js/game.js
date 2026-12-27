/* ============================================================
   小猫接星星 · 原生 Canvas 小游戏
   配色沿用站点：宣纸米 / 墨棕 / 朱砂 / 淡墨灰
   ============================================================ */
(function () {
  'use strict';

  var canvas = document.getElementById('gameCanvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var stage = document.getElementById('stage');

  var W = 720, H = 420;
  var C = {
    paper: '#F4EDE0', paper2: '#FBF7EF', ink: '#3A3128',
    seal: '#B23A2E', muted: '#8C8172', line: '#D9CDB8',
    star: '#C97B2E', starLight: '#E3B25C'
  };

  // 高清屏适配：内部像素放大，逻辑坐标仍为 720×420
  function setupDpr() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupDpr();
  window.addEventListener('resize', setupDpr);

  /* ---------- DOM ---------- */
  var elScore = document.getElementById('hudScore');
  var elBest = document.getElementById('hudBest');
  var elTime = document.getElementById('hudTime');
  var elHearts = document.getElementById('hudHearts');
  var overlay = document.getElementById('overlay');
  var overlaySeal = document.getElementById('overlaySeal');
  var overlayTitle = document.getElementById('overlayTitle');
  var overlayDesc = document.getElementById('overlayDesc');
  var overlayScore = document.getElementById('overlayScore');
  var btnStart = document.getElementById('btnStart');
  var btnPause = document.getElementById('btnPause');
  var btnRestart = document.getElementById('btnRestart');

  var BEST_KEY = 'jx_cat_star_best';
  var best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) {}
  elBest.textContent = best;

  /* ---------- 状态 ---------- */
  var DURATION = 30;
  var state = 'ready'; // ready | playing | paused | over
  var score = 0, timeLeft = DURATION, lives = 3;
  var cat = { x: W / 2, y: H - 58, w: 86, h: 60, targetX: W / 2, blink: 0, happy: 0 };
  var items = [];   // { x, y, r, vy, kind, rot, spin }
  var particles = [];
  var spawnTimer = 0, spawnGap = 0.85;
  var lastTime = 0, raf = 0;
  var keys = { left: false, right: false };

  function pad(n) { return String(Math.max(0, Math.round(n))).padStart(2, '0'); }

  function updateHud() {
    elScore.textContent = score;
    elBest.textContent = best;
    elTime.textContent = pad(timeLeft);
    var s = '';
    for (var i = 0; i < 3; i++) s += i < lives ? '♥' : '<span class="lost">♥</span>';
    elHearts.innerHTML = s;
  }

  function showOverlay(seal, title, desc, btnLabel, showScore) {
    overlaySeal.textContent = seal;
    overlayTitle.textContent = title;
    overlayDesc.textContent = desc;
    btnStart.textContent = btnLabel;
    if (showScore) {
      overlayScore.hidden = false;
      overlayScore.innerHTML = '本局得分 <b>' + score + '</b> · 最高 <b>' + best + '</b>';
    } else {
      overlayScore.hidden = true;
    }
    overlay.classList.remove('hidden');
  }
  function hideOverlay() { overlay.classList.add('hidden'); }

  function reset() {
    score = 0; timeLeft = DURATION; lives = 3;
    items = []; particles = [];
    cat.x = cat.targetX = W / 2;
    cat.happy = 0;
    spawnTimer = 0; spawnGap = 0.85;
    updateHud();
  }

  function start() {
    reset();
    state = 'playing';
    hideOverlay();
    btnPause.disabled = false;
    btnPause.textContent = '暂停';
    lastTime = performance.now();
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function pause() {
    if (state !== 'playing') return;
    state = 'paused';
    btnPause.textContent = '继续';
    showOverlay('歇', '小猫歇一会儿', '点「继续」回到画面，星星会接着落下来。', '继续游戏 →', false);
  }
  function resume() {
    if (state !== 'paused') return;
    state = 'playing';
    hideOverlay();
    btnPause.textContent = '暂停';
    lastTime = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function gameOver(reason) {
    state = 'over';
    btnPause.disabled = true;
    if (score > best) {
      best = score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
    }
    updateHud();
    var title = reason === 'hearts' ? '哎呀，墨点太多了' : '时间到啦';
    var desc = reason === 'hearts'
      ? '小猫被墨点蹭了一身，躲开深色的墨点再来一次吧～'
      : '这一轮接得真不错，要不要再挑战一次更高分？';
    showOverlay(reason === 'hearts' ? '喵…' : '✦', title, desc, '再玩一次 →', true);
  }

  /* ---------- 生成掉落物 ---------- */
  function spawn() {
    var isInk = Math.random() < 0.24;
    items.push({
      x: 34 + Math.random() * (W - 68),
      y: -30,
      r: isInk ? 14 : 15 + Math.random() * 5,
      vy: (isInk ? 120 : 105) + Math.random() * 75 + (DURATION - timeLeft) * 2.2,
      kind: isInk ? 'ink' : 'star',
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2
    });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n + Math.random() * 0.5;
      var sp = 60 + Math.random() * 90;
      particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        life: 0.55, max: 0.55, r: 2 + Math.random() * 3, color: color
      });
    }
  }

  /* ---------- 绘制 ---------- */
  function drawStar(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = i * Math.PI / 4 - Math.PI / 2;
      var rad = i % 2 === 0 ? r : r * 0.42;
      var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.seal;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawInk(x, y, r) {
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251,247,239,.5)';
    ctx.fill();
    ctx.restore();
  }

  function drawCat() {
    var x = cat.x, y = cat.y;
    var bounce = state === 'playing' ? Math.sin(performance.now() / 180) * 2 : 0;
    y += bounce;
    ctx.save();
    // 身体（纸感米白）
    ctx.fillStyle = C.paper2;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 14, cat.w * 0.36, cat.h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // 耳朵
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 8); ctx.lineTo(x - 30, y - 34); ctx.lineTo(x - 8, y - 18); ctx.closePath();
    ctx.moveTo(x + 26, y - 8); ctx.lineTo(x + 30, y - 34); ctx.lineTo(x + 8, y - 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // 耳内朱砂
    ctx.fillStyle = 'rgba(178,58,46,.35)';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 13); ctx.lineTo(x - 27, y - 29); ctx.lineTo(x - 13, y - 19); ctx.closePath();
    ctx.moveTo(x + 24, y - 13); ctx.lineTo(x + 27, y - 29); ctx.lineTo(x + 13, y - 19); ctx.closePath();
    ctx.fill();
    // 头
    ctx.fillStyle = C.paper2;
    ctx.beginPath();
    ctx.arc(x, y - 6, 28, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // 眯眼微笑（呼应首页小猫）
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 10, y - 8, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 10, y - 8, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    // 鼻子 + 嘴
    ctx.fillStyle = C.seal;
    ctx.beginPath();
    ctx.moveTo(x, y - 1); ctx.lineTo(x - 3.5, y - 4.5); ctx.lineTo(x + 3.5, y - 4.5); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 1); ctx.quadraticCurveTo(x - 4, y + 4, x - 8, y + 1);
    ctx.moveTo(x, y - 1); ctx.quadraticCurveTo(x + 4, y + 4, x + 8, y + 1);
    ctx.stroke();
    // 胡须
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 2); ctx.lineTo(x - 34, y - 5);
    ctx.moveTo(x - 20, y + 2); ctx.lineTo(x - 34, y + 4);
    ctx.moveTo(x + 20, y - 2); ctx.lineTo(x + 34, y - 5);
    ctx.moveTo(x + 20, y + 2); ctx.lineTo(x + 34, y + 4);
    ctx.stroke();
    // 接星星的小爪 /  basket
    ctx.strokeStyle = C.seal;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 30); ctx.quadraticCurveTo(x, y - 46, x + 22, y - 30);
    ctx.stroke();
    // 朱砂铃铛
    ctx.fillStyle = C.seal;
    ctx.beginPath(); ctx.arc(x, y + 22, 4, 0, Math.PI * 2); ctx.fill();
    // 接到星星时的开心光圈
    if (cat.happy > 0) {
      ctx.strokeStyle = 'rgba(178,58,46,' + (cat.happy * 0.7) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y - 4, 42 + (1 - cat.happy) * 14, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawScene() {
    ctx.clearRect(0, 0, W, H);
    // 底部纸桌线
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, H - 26); ctx.lineTo(W, H - 26);
    ctx.stroke();
    // 淡淡的手绘云 / 星星装饰
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = C.seal;
    ctx.font = '18px serif';
    ctx.fillText('✦', 60, 70);
    ctx.fillText('✧', 640, 96);
    ctx.fillText('✦', 560, 48);
    ctx.restore();
    // 掉落物
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.kind === 'ink') drawInk(it.x, it.y, it.r);
      else drawStar(it.x, it.y, it.r, it.rot, i % 2 ? C.starLight : C.star);
    }
    // 粒子
    for (var j = 0; j < particles.length; j++) {
      var p = particles[j];
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawCat();
  }

  /* ---------- 主循环 ---------- */
  function loop(now) {
    if (state !== 'playing') return;
    var dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; updateHud(); drawScene(); gameOver('time'); return; }

    // 键盘控制
    var kbSpeed = 420;
    if (keys.left) cat.targetX -= kbSpeed * dt;
    if (keys.right) cat.targetX += kbSpeed * dt;
    cat.targetX = Math.max(cat.w / 2, Math.min(W - cat.w / 2, cat.targetX));
    // 平滑跟随
    cat.x += (cat.targetX - cat.x) * Math.min(1, dt * 16);
    if (cat.happy > 0) cat.happy = Math.max(0, cat.happy - dt * 2);

    // 生成
    spawnTimer += dt;
    if (spawnTimer >= spawnGap) {
      spawnTimer = 0;
      spawn();
      spawnGap = Math.max(0.38, 0.85 - (DURATION - timeLeft) * 0.014);
    }

    // 更新掉落物 & 碰撞
    var catchX = cat.x, catchY = cat.y - 34, catchR = 44;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      it.y += it.vy * dt;
      it.rot += it.spin * dt;
      var dx = it.x - catchX, dy = it.y - catchY;
      if (dy > -catchR * 0.5 && dy < catchR * 0.7 && Math.abs(dx) < catchR) {
        if (it.kind === 'star') {
          score += 10;
          cat.happy = 1;
          burst(it.x, it.y, C.star, 7);
        } else {
          lives -= 1;
          burst(it.x, it.y, C.ink, 9);
        }
        items.splice(i, 1);
        updateHud();
        if (lives <= 0) { drawScene(); gameOver('hearts'); return; }
        continue;
      }
      if (it.y > H + 30) items.splice(i, 1);
    }

    // 粒子
    for (var j = particles.length - 1; j >= 0; j--) {
      var p = particles[j];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(j, 1);
    }

    updateHud();
    drawScene();
    raf = requestAnimationFrame(loop);
  }

  /* ---------- 输入：鼠标 / 触摸 / 键盘 ---------- */
  function setTargetFromClientX(clientX) {
    var rect = canvas.getBoundingClientRect();
    var x = (clientX - rect.left) / rect.width * W;
    cat.targetX = Math.max(cat.w / 2, Math.min(W - cat.w / 2, x));
  }
  stage.addEventListener('mousemove', function (e) {
    if (state === 'playing') setTargetFromClientX(e.clientX);
  });
  stage.addEventListener('touchstart', function (e) {
    if (state === 'playing' && e.touches[0]) { setTargetFromClientX(e.touches[0].clientX); }
  }, { passive: true });
  stage.addEventListener('touchmove', function (e) {
    if (state === 'playing' && e.touches[0]) {
      e.preventDefault();
      setTargetFromClientX(e.touches[0].clientX);
    }
  }, { passive: false });

  // 仅在游戏舞台进入视口时响应键盘，避免与同页 3D 展厅的方向键互相干扰
  function inView() {
    var r = stage.getBoundingClientRect();
    return r.top < window.innerHeight * 0.9 && r.bottom > window.innerHeight * 0.1;
  }
  document.addEventListener('keydown', function (e) {
    if (!inView()) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; if (state === 'playing') e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; if (state === 'playing') e.preventDefault(); }
    if (e.key === ' ' && (state === 'playing' || state === 'paused')) {
      e.preventDefault();
      if (state === 'playing') pause(); else resume();
    }
  });
  document.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  /* ---------- 按钮 ---------- */
  btnStart.addEventListener('click', function () {
    if (state === 'paused') resume(); else start();
  });
  btnPause.addEventListener('click', function () {
    if (state === 'playing') pause(); else if (state === 'paused') resume();
  });
  btnRestart.addEventListener('click', start);

  /* ---------- 初始画面 ---------- */
  reset();
  drawScene();
})();
