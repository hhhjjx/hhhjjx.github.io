/* ============================================================
   作品集 · 3D 立体展台（Coverflow 卡片轮播）
   展品：4 次课程作业，宣纸装裱展板，Three.js 原生实现 + 平面降级
   ============================================================ */
(function () {
  'use strict';

  var ART = [
    { char: '活', no: 'NO.01', cat: '视频 · 名著解读', title: '《活着》一分钟解读', desc: '余华《活着》的短视频策划：从选题、12 镜头分镜到 AI 生图与成片合成。', href: 'index02.html' },
    { char: '感', no: 'NO.02', cat: '交互设计 · 灵感管理', title: '我的个人灵感库', desc: '带分类导航、关键词搜索与卡片浏览的个人灵感管理系统，信息架构清晰。', href: 'index03.html' },
    { char: '真', no: 'NO.03', cat: '视觉设计 · 演示网页', title: '谁定义了真相？', desc: '从《喜鹊谋杀案》看新闻叙事与事实核查，8 页单文件交互演示网页。', href: 'index04.html' },
    { char: '默', no: 'NO.04', cat: '交互设计 · 互动课堂', title: '沉默的螺旋', desc: '传播学互动教材：图文讲解、Canvas 动画微课与可操作的螺旋形成模拟器。', href: 'index05.html' }
  ];
  var N = ART.length;

  /* ---------- DOM ---------- */
  var canvas = document.getElementById('w3dCanvas');
  if (!canvas) return;
  var shell = document.getElementById('w3dShell');
  var infoNo = document.getElementById('w3dNo');
  var infoTitle = document.getElementById('w3dTitle');
  var infoDesc = document.getElementById('w3dDesc');
  var btnDetail = document.getElementById('w3dDetail');
  var btnMode = document.getElementById('w3dMode');
  var dotsBox = document.getElementById('w3dDots');
  var viewtag = document.getElementById('w3dViewtag');
  var hint = document.getElementById('w3dHint');
  var flatGallery = document.getElementById('w3dFlat');
  var countEl = document.getElementById('w3dCount');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 当前展品 & 圆点 ---------- */
  var current = 0;
  var targetPos = 0, pos = 0; // 连续坐标，支持平滑循环
  function select(i) {
    current = (i + N) % N;
    // 取与当前 pos 最接近的同余整数，避免循环时跳变
    var k = Math.round((targetPos - current) / N);
    targetPos = k * N + current;
    updateInfo();
  }
  var dots = [];
  ART.forEach(function (_, i) {
    var d = document.createElement('button');
    d.className = 'w3d-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', '第 ' + (i + 1) + ' 件：' + ART[i].title);
    d.addEventListener('click', function () { select(i); });
    dotsBox.appendChild(d);
    dots.push(d);
  });
  function updateInfo() {
    var a = ART[current];
    infoNo.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    infoTitle.textContent = a.title;
    infoDesc.textContent = a.desc;
    btnDetail.setAttribute('href', a.href);
    if (countEl) countEl.textContent = infoNo.textContent;
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  /* ---------- 平面降级画廊 ---------- */
  function buildFlatGallery() {
    flatGallery.innerHTML = '';
    ART.forEach(function (a, i) {
      var card = document.createElement('a');
      card.className = 'w3d-flat-card';
      card.href = a.href;
      var art = document.createElement('div');
      art.className = 'wfc-art';
      art.innerHTML = '<span class="wfc-no">' + a.no + '</span><span class="wfc-char">' + a.char + '</span>';
      var body = document.createElement('div');
      body.className = 'wfc-body';
      var h = document.createElement('h3');
      h.textContent = a.title;
      var p = document.createElement('p');
      p.textContent = a.cat + ' · ' + a.desc;
      body.appendChild(h); body.appendChild(p);
      card.appendChild(art); card.appendChild(body);
      flatGallery.appendChild(card);
    });
  }
  buildFlatGallery();

  var mode = '3d'; // '3d' | 'flat'
  function setModeFlat() {
    mode = 'flat';
    canvas.classList.add('is-hidden');
    flatGallery.classList.remove('is-hidden');
    document.getElementById('w3dPrev').classList.add('is-hidden');
    document.getElementById('w3dNext').classList.add('is-hidden');
    dotsBox.classList.add('is-hidden');
    hint.classList.add('is-hidden');
    viewtag.textContent = '平面模式';
    btnMode.textContent = '切换 3D 展台';
  }
  function setMode3d() {
    mode = '3d';
    canvas.classList.remove('is-hidden');
    flatGallery.classList.add('is-hidden');
    document.getElementById('w3dPrev').classList.remove('is-hidden');
    document.getElementById('w3dNext').classList.remove('is-hidden');
    dotsBox.classList.remove('is-hidden');
    hint.classList.remove('is-hidden');
    viewtag.textContent = '3D 模式';
    btnMode.textContent = '切换平面展板';
    if (renderer) renderer.setSize(canvas.clientWidth || 960, getHeight(), false);
  }
  btnMode.addEventListener('click', function () {
    if (!has3d) return;
    if (mode === '3d') setModeFlat(); else setMode3d();
  });

  /* ---------- WebGL 能力检测 ---------- */
  var has3d = false;
  try {
    var test = document.createElement('canvas');
    has3d = !!(window.THREE && (test.getContext('webgl') || test.getContext('experimental-webgl')));
  } catch (e) { has3d = false; }

  var renderer, scene, camera, panels = [];
  function getHeight() { return window.innerWidth <= 768 ? 340 : 440; }

  if (!has3d || reduceMotion) {
    setModeFlat();
    if (!has3d) btnMode.classList.add('is-hidden');
  } else {
    init3d();
  }

  /* ---------- 宣纸装裱展板贴图 ---------- */
  function makeCardTexture(a, index) {
    var c = document.createElement('canvas');
    c.width = 720; c.height = 520;
    var g = c.getContext('2d');
    // 宣纸装裱底
    g.fillStyle = '#FBF7EF';
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#D9CDB8';
    g.lineWidth = 8;
    g.strokeRect(4, 4, c.width - 8, c.height - 8);
    g.strokeStyle = 'rgba(178,58,46,.55)';
    g.lineWidth = 2;
    g.strokeRect(20, 20, c.width - 40, c.height - 40);
    // 编号
    g.fillStyle = '#8C8172';
    g.font = '22px sans-serif';
    g.textAlign = 'left';
    g.fillText(a.no, 38, 62);
    // 手绘虚线圆 + 大字
    g.save();
    g.setLineDash([10, 8]);
    g.strokeStyle = 'rgba(178,58,46,.28)';
    g.lineWidth = 3;
    g.beginPath(); g.arc(360, 230, 122, 0, Math.PI * 2); g.stroke();
    g.restore();
    g.fillStyle = 'rgba(178,58,46,.82)';
    g.font = 'bold 150px "Songti SC","SimSun",serif';
    g.textAlign = 'center';
    g.fillText(a.char, 360, 280);
    // 星点装饰
    g.fillStyle = 'rgba(178,58,46,.5)';
    g.font = '24px serif';
    g.fillText('✦', 118, 128);
    g.fillText('✧', 604, 350);
    // 底部题签
    g.textAlign = 'left';
    g.fillStyle = '#B23A2E';
    g.font = 'bold 28px "Songti SC","SimSun",serif';
    g.fillText(a.title, 38, 428);
    g.fillStyle = '#8C8172';
    g.font = '18px sans-serif';
    g.fillText(a.cat, 38, 462);
    // 底部右角「查看 →」
    g.textAlign = 'right';
    g.fillStyle = '#B23A2E';
    g.font = '18px sans-serif';
    g.fillText('查看详情 →', c.width - 38, 462);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function init3d() {
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.setSize(canvas.clientWidth || 960, getHeight(), false);
    } catch (e) {
      setModeFlat();
      btnMode.classList.add('is-hidden');
      return;
    }
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(50, (canvas.clientWidth || 960) / getHeight(), 0.1, 100);
    camera.position.set(0, 0.3, 7.1);
    camera.lookAt(0, 0.1, 0);

    var planeW = 2.9, planeH = 2.1;
    var rayTargets = [];
    ART.forEach(function (a, i) {
      var tex = makeCardTexture(a, i);
      var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
      mesh.userData.index = i;
      scene.add(mesh);
      panels.push(mesh);
      rayTargets.push(mesh);
    });

    // 地面同心圆装饰
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xB23A2E, side: THREE.DoubleSide, transparent: true, opacity: 0.18 });
    [2.0, 3.6].forEach(function (r) {
      var ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.03, 96), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.55;
      scene.add(ring);
    });

    /* ---------- 布局：Coverflow ---------- */
    function wrapDist(d) {
      return ((d + N / 2) % N + N) % N - N / 2;
    }
    function layout() {
      panels.forEach(function (mesh, i) {
        var d = wrapDist(i - pos);
        var ad = Math.abs(d);
        mesh.position.set(d * 2.5, 0.12 - ad * 0.06, -ad * 1.7 - 0.2);
        mesh.rotation.y = Math.max(-0.62, Math.min(0.62, -d * 0.48));
        mesh.rotation.z = d * 0.02;
        var s = Math.max(0.55, 1 - ad * 0.14);
        mesh.scale.set(s, s, 1);
        mesh.material.opacity = Math.max(0.32, 1 - ad * 0.24);
        mesh.renderOrder = Math.round(10 - ad * 2);
      });
    }

    /* ---------- 点击拾取 ---------- */
    var raycaster = new THREE.Raycaster();
    var mouse = new THREE.Vector2();
    function pick(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      var hits = raycaster.intersectObjects(rayTargets, false);
      if (hits.length) {
        var idx = hits[0].object.userData.index;
        if (idx === current) {
          window.location.href = ART[current].href; // 点正中展板进入详情
        } else {
          select(idx);
        }
        return true;
      }
      return false;
    }

    /* ---------- 拖拽 / 触摸 ---------- */
    var dragging = false, moved = false, startX = 0, startY = 0, startTarget = 0;
    function down(x, y) { dragging = true; moved = false; startX = x; startY = y; startTarget = targetPos; }
    function move(x) {
      if (!dragging) return;
      var dx = x - startX;
      if (Math.abs(dx) > 6) moved = true;
      targetPos = startTarget - dx * 0.006;
    }
    function up(x, y) {
      if (!dragging) return;
      dragging = false;
      if (!moved) pick(x, y);
      else select(Math.round(targetPos));
    }
    canvas.addEventListener('mousedown', function (e) { down(e.clientX, e.clientY); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); });
    window.addEventListener('mouseup', function (e) { if (dragging) up(e.clientX, e.clientY); });
    canvas.addEventListener('touchstart', function (e) { if (e.touches[0]) down(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    canvas.addEventListener('touchmove', function (e) {
      if (e.touches[0]) { move(e.touches[0].clientX); e.preventDefault(); }
    }, { passive: false });
    canvas.addEventListener('touchend', function (e) { if (e.changedTouches[0]) up(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });

    document.getElementById('w3dPrev').addEventListener('click', function () { select(current - 1); });
    document.getElementById('w3dNext').addEventListener('click', function () { select(current + 1); });

    // 仅当展台进入视口且灯箱关闭时响应方向键
    function inView() {
      var r = shell.getBoundingClientRect();
      return r.top < window.innerHeight * 0.9 && r.bottom > window.innerHeight * 0.1;
    }
    var aiLb = document.getElementById('lightbox');
    document.addEventListener('keydown', function (e) {
      if (mode !== '3d' || !inView()) return;
      if (aiLb && !aiLb.hidden) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); select(current - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); select(current + 1); }
    });

    window.addEventListener('resize', function () {
      var w = canvas.clientWidth || 960, h = getHeight();
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    });

    /* ---------- 渲染循环 ---------- */
    function tick() {
      requestAnimationFrame(tick);
      if (mode !== '3d') return;
      pos += (targetPos - pos) * 0.12;
      layout();
      renderer.render(scene, camera);
    }
    updateInfo();
    layout();
    tick();
  }
})();
