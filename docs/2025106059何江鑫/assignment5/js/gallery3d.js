/* ============================================================
   3D 环形画廊 · Three.js 原生实现 + 平面渐进降级
   展品：8 件 AI 作品（7 图 + 1 视频）
   ============================================================ */
(function () {
  'use strict';

  var ART = [
    { img: 'assets/ai/beach-family.webp', title: '夕阳下的奔跑', desc: '金色海岸与长影，用暖光讲一个关于陪伴的故事。', tag: '暖色插画' },
    { img: 'assets/ai/jellyfish-poem.webp', title: '沧波碧天长', desc: '为原创诗句生成的水母、锦鲤与珠贝共游的深海画面。', tag: '诗意配图' },
    { img: 'assets/ai/whale-poem.webp', title: '深蓝起清鸣', desc: '巨鲸游过珊瑚礁，把一句诗变成可看见的深蓝空间。', tag: '诗意配图' },
    { img: 'assets/ai/lady-lily.webp', title: '百合与书', desc: '拱廊与光环之间，尝试古典油画质感的静谧人物像。', tag: '古典人物' },
    { img: 'assets/ai/reading-lady.webp', title: '窗下读书', desc: '竹影与远山之间，用淡彩工笔留住一个安静的下午。', tag: '国风工笔' },
    { img: 'assets/ai/floral-pattern.webp', title: '金枝纹样', desc: '金色枝蔓与小白花，探索可复用的连续装饰图案。', tag: '装饰纹样' },
    { img: 'assets/ai/ancient-mirror.webp', title: '沉海古镜', desc: '用一面沉入海底的唐镜，把大唐与四海的故事视觉化。', tag: '文物想象' },
    { video: 'assets/ai/ai-showcase.mp4', poster: 'assets/ai/beach-family.webp', title: 'AI 动态影像', desc: '一段 15 秒的 AI 生成短片，练习画面到动态叙事的转化。', tag: '动态影像' }
  ];
  var N = ART.length;

  /* ---------- DOM ---------- */
  var canvas = document.getElementById('g3dCanvas');
  var shell = document.getElementById('g3dShell');
  var infoNo = document.getElementById('giNo');
  var infoTitle = document.getElementById('giTitle');
  var infoDesc = document.getElementById('giDesc');
  var btnZoom = document.getElementById('giZoom');
  var btnMode = document.getElementById('giMode');
  var dotsBox = document.getElementById('g3dDots');
  var viewtag = document.getElementById('g3dViewtag');
  var hint = document.getElementById('g3dHint');
  var flatGallery = document.getElementById('flatGallery');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 当前展品 & 圆点 ---------- */
  var current = 0;
  var step = Math.PI * 2 / N;
  var targetAngle = 0, angle = 0;
  function select(i) {
    current = (i + N) % N;
    targetAngle = -current * step;
    updateInfo();
  }
  var dots = [];
  ART.forEach(function (_, i) {
    var d = document.createElement('button');
    d.className = 'g3d-dot' + (i === 0 ? ' active' : '');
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
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  /* ---------- 灯箱 ---------- */
  var lb = document.getElementById('lightbox');
  var lbMedia = document.getElementById('lbMedia');
  var lbTitle = document.getElementById('lbTitle');
  var lbDesc = document.getElementById('lbDesc');
  function renderLb(idx) {
    var a = ART[idx];
    lbMedia.innerHTML = '';
    if (a.video) {
      var v = document.createElement('video');
      v.src = a.video; v.controls = true; v.playsInline = true;
      if (a.poster) v.poster = a.poster;
      lbMedia.appendChild(v);
    } else {
      var im = document.createElement('img');
      im.src = a.img; im.alt = a.title;
      lbMedia.appendChild(im);
    }
    lbTitle.textContent = a.title;
    lbDesc.textContent = a.desc;
  }
  var openIdx = 0;
  function openLb(idx) {
    openIdx = (idx + N) % N;
    renderLb(openIdx);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.hidden = true;
    lbMedia.innerHTML = '';
    document.body.style.overflow = '';
  }
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function () { openLb(openIdx - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { openLb(openIdx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') openLb(openIdx - 1);
    else if (e.key === 'ArrowRight') openLb(openIdx + 1);
  });
  btnZoom.addEventListener('click', function () { openLb(current); });

  /* ---------- 平面降级画廊 ---------- */
  function buildFlatGallery() {
    flatGallery.innerHTML = '';
    ART.forEach(function (a, i) {
      var card = document.createElement('article');
      card.className = 'flat-card';
      var img = document.createElement('img');
      img.src = a.video ? a.poster : a.img;
      img.alt = a.title;
      img.loading = 'lazy';
      var body = document.createElement('div');
      body.className = 'fc-body';
      var h = document.createElement('h3');
      h.textContent = String(i + 1).padStart(2, '0') + ' · ' + a.title + (a.video ? ' ▶' : '');
      var p = document.createElement('p');
      p.textContent = a.tag + ' · ' + a.desc;
      body.appendChild(h); body.appendChild(p);
      card.appendChild(img); card.appendChild(body);
      card.addEventListener('click', function () { current = i; updateInfo(); openLb(i); });
      flatGallery.appendChild(card);
    });
  }
  buildFlatGallery();

  var mode = '3d'; // '3d' | 'flat'
  function setModeFlat() {
    mode = 'flat';
    canvas.classList.add('is-hidden');
    flatGallery.classList.remove('is-hidden');
    document.getElementById('g3dPrev').classList.add('is-hidden');
    document.getElementById('g3dNext').classList.add('is-hidden');
    dotsBox.classList.add('is-hidden');
    hint.classList.add('is-hidden');
    viewtag.textContent = '平面模式';
    btnMode.textContent = '切换 3D 展厅';
    btnZoom.classList.add('is-hidden');
  }
  function setMode3d() {
    mode = '3d';
    canvas.classList.remove('is-hidden');
    flatGallery.classList.add('is-hidden');
    document.getElementById('g3dPrev').classList.remove('is-hidden');
    document.getElementById('g3dNext').classList.remove('is-hidden');
    dotsBox.classList.remove('is-hidden');
    hint.classList.remove('is-hidden');
    viewtag.textContent = '3D 模式';
    btnMode.textContent = '切换平面画廊';
    btnZoom.classList.remove('is-hidden');
    if (renderer) { renderer.setSize(canvas.clientWidth || 960, getHeight()); }
    if (wakeGallery) wakeGallery();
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

  var renderer, scene, camera, group, panels = [];
  var wakeGallery = null; // 视口可见时唤醒渲染循环
  function getHeight() { return window.innerWidth <= 768 ? 360 : 460; }

  if (!has3d || reduceMotion) {
    setModeFlat();
    if (!has3d) btnMode.classList.add('is-hidden'); // 设备不支持时不允许切 3D
  } else {
    init3d();
  }

  function makeFrameTexture(a, index) {
    var c = document.createElement('canvas');
    c.width = 720; c.height = 520;
    var g = c.getContext('2d');
    // 宣纸装裱底
    g.fillStyle = '#FBF7EF';
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#D9CDB8';
    g.lineWidth = 8;
    g.strokeRect(4, 4, c.width - 8, c.height - 8);
    // 朱砂细框
    g.strokeStyle = 'rgba(178,58,46,.55)';
    g.lineWidth = 2;
    g.strokeRect(20, 20, c.width - 40, c.height - 40);
    // 图片区
    var ix = 34, iy = 34, iw = c.width - 68, ih = 400;
    var img = new Image();
    img.onload = function () {
      // object-fit: cover
      var r = Math.max(iw / img.width, ih / img.height);
      var dw = img.width * r, dh = img.height * r;
      g.save();
      g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
      g.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
      if (a.video) {
        // 视频封面加暗色蒙层与播放三角，区别于静态图
        g.fillStyle = 'rgba(40,32,24,.38)';
        g.fillRect(ix, iy, iw, ih);
        g.fillStyle = 'rgba(251,247,239,.92)';
        g.beginPath();
        var cx = ix + iw / 2, cy = iy + ih / 2;
        g.moveTo(cx - 22, cy - 30); g.lineTo(cx + 34, cy); g.lineTo(cx - 22, cy + 30);
        g.closePath(); g.fill();
        g.fillStyle = '#FBF7EF';
        g.font = 'bold 26px "Songti SC","SimSun",serif';
        g.textAlign = 'center';
        g.fillText('▶ AI 动态影像', cx, iy + ih - 24);
      }
      g.restore();
      tex.needsUpdate = true;
    };
    img.src = a.video ? a.poster : a.img;
    // 底部题签
    g.fillStyle = '#B23A2E';
    g.font = 'bold 24px "Songti SC", "SimSun", serif';
    g.fillText(String(index + 1).padStart(2, '0') + '  ' + a.title, 34, 478);
    g.fillStyle = '#8C8172';
    g.font = '18px sans-serif';
    g.fillText(a.tag + (a.video ? ' · ▶ 视频' : ' · AI 图像'), 34, 504);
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
    camera = new THREE.PerspectiveCamera(52, (canvas.clientWidth || 960) / getHeight(), 0.1, 100);
    camera.position.set(0, 0.5, 8.8);
    camera.lookAt(0, 0.1, 0);

    group = new THREE.Group();
    scene.add(group);

    var R = 4.4;
    var planeW = 2.6, planeH = 1.9;
    var rayTargets = [];

    ART.forEach(function (a, i) {
      var ang = i * step;
      var tex = makeFrameTexture(a, i);
      var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true });
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), mat);
      // 展板位于圆周、朝外；当前展品转到 +Z 正对相机
      mesh.position.set(Math.sin(ang) * R, 0.2, Math.cos(ang) * R);
      mesh.rotation.y = ang;
      mesh.userData.index = i;
      group.add(mesh);
      panels.push(mesh);
      rayTargets.push(mesh);
    });

    // 地面同心圆装饰（宣纸质感）
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xB23A2E, side: THREE.DoubleSide, transparent: true, opacity: 0.2 });
    [2.1, 4.4, 5.6].forEach(function (r) {
      var ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.03, 96), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.3;
      scene.add(ring);
    });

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
        select(idx);
        openLb(idx);
        return true;
      }
      return false;
    }

    /* ---------- 拖拽 / 触摸 ---------- */
    var dragging = false, moved = false, startX = 0, startY = 0, startAngle = 0;
    function down(x, y) { dragging = true; moved = false; startX = x; startY = y; startAngle = targetAngle; }
    function move(x) {
      if (!dragging) return;
      var dx = x - startX;
      if (Math.abs(dx) > 6) moved = true;
      targetAngle = startAngle - dx * 0.006;
    }
    function up(x, y) {
      if (!dragging) return;
      dragging = false;
      if (!moved) pick(x, y);
      else {
        // 吸附到最近展板
        var near = Math.round(targetAngle / step) % N;
        if (near < 0) near += N;
        select(near);
      }
    }
    canvas.addEventListener('mousedown', function (e) { down(e.clientX, e.clientY); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); });
    window.addEventListener('mouseup', function (e) { if (dragging) up(e.clientX, e.clientY); });
    canvas.addEventListener('touchstart', function (e) { if (e.touches[0]) down(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    canvas.addEventListener('touchmove', function (e) {
      if (e.touches[0]) { move(e.touches[0].clientX); e.preventDefault(); }
    }, { passive: false });
    canvas.addEventListener('touchend', function (e) { if (e.changedTouches[0]) up(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });

    document.getElementById('g3dPrev').addEventListener('click', function () { select(current - 1); });
    document.getElementById('g3dNext').addEventListener('click', function () { select(current + 1); });
    // 仅当 3D 展厅进入视口时响应方向键，避免与同页小游戏互相干扰
    function inView() {
      var r = shell.getBoundingClientRect();
      return r.top < window.innerHeight * 0.9 && r.bottom > window.innerHeight * 0.1;
    }
    document.addEventListener('keydown', function (e) {
      if (lb.hidden && mode === '3d' && inView() && !isTyping(e.target)) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(current - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); select(current + 1); }
      }
    });
    function isTyping(t) { return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'); }

    window.addEventListener('resize', function () {
      var w = canvas.clientWidth || 960, h = getHeight();
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    });

    /* ---------- 渲染循环：仅当展厅在视口内时逐帧绘制，滚出后自动休眠 ---------- */
    var onScreen = true, running = false;
    function frame() {
      if (!onScreen || mode !== '3d') { running = false; return; }
      angle += (targetAngle - angle) * 0.12;
      group.rotation.y = angle;
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    function wake() {
      if (running || mode !== '3d') return;
      running = true;
      requestAnimationFrame(frame);
    }
    wakeGallery = wake;
    if ('IntersectionObserver' in window) {
      var visIo = new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        if (onScreen) wake();
      }, { threshold: 0.02 });
      visIo.observe(shell);
    }
    updateInfo();
    wake();
  }
})();
