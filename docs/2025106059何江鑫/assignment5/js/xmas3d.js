/* ============================================================
   圣诞树 · 写实风格 3D 立体交互作品展（Three.js 原生 + 平面降级）
   程序化松针枝条 + PBR 材质 + 真实阴影 + 包装纸缎带礼盒 + 暖光灯串
   ============================================================ */
(function () {
  'use strict';

  var GIFTS = [
    { title: '《活着》一分钟解读', cat: '视频 · 名著解读', desc: '余华《活着》的短视频策划：选题、12 镜头分镜到 AI 生图与成片合成。', href: 'index02.html', glyph: '活', wrap: 0x9E2B25, ribbon: 0xD9A441, pattern: 'stripe' },
    { title: '我的个人灵感库', cat: '交互设计 · 灵感管理', desc: '带分类导航、关键词搜索与卡片浏览的个人灵感管理系统。', href: 'index03.html', glyph: '感', wrap: 0x1F5138, ribbon: 0xE6C46A, pattern: 'dot' },
    { title: '谁定义了真相？', cat: '视觉设计 · 演示网页', desc: '从《喜鹊谋杀案》看新闻叙事与事实核查，8 页单文件交互演示。', href: 'index04.html', glyph: '真', wrap: 0xB23A2E, ribbon: 0xF4EDE0, pattern: 'check' },
    { title: '沉默的螺旋', cat: '交互设计 · 互动课堂', desc: '传播学互动教材：图文讲解、Canvas 动画微课与螺旋形成模拟器。', href: 'index05.html', glyph: '默', wrap: 0x244A36, ribbon: 0xD9A441, pattern: 'stripe' },
    { title: '夕阳下的奔跑', cat: 'AI 图像 · 暖色插画', desc: '金色海岸与长影，用暖光讲一个关于陪伴的故事。', href: 'index01.html#ai-lab', img: 'assets/ai/beach-family.webp', wrap: 0xA6342C, ribbon: 0xE6C46A, pattern: 'dot' },
    { title: '沧波碧天长', cat: 'AI 图像 · 诗意配图', desc: '为原创诗句生成的水母、锦鲤与珠贝共游的深海画面。', href: 'index01.html#ai-lab', img: 'assets/ai/jellyfish-poem.webp', wrap: 0x2E6B4F, ribbon: 0xF4EDE0, pattern: 'check' },
    { title: '窗下读书', cat: 'AI 图像 · 国风工笔', desc: '竹影与远山之间，用淡彩工笔留住一个安静的下午。', href: 'index01.html#ai-lab', img: 'assets/ai/reading-lady.webp', wrap: 0x8E2A22, ribbon: 0xD9A441, pattern: 'stripe' },
    { title: 'AI 动态影像', cat: 'AIGC · 动态影像', desc: '一段 15 秒的 AI 生成短片，练习画面到动态叙事的转化。', href: 'index01.html#ai-lab', img: 'assets/ai/beach-family.webp', video: true, wrap: 0x1C4431, ribbon: 0xE6C46A, pattern: 'dot' }
  ];
  var N = GIFTS.length;

  /* ---------- DOM ---------- */
  var canvas = document.getElementById('xmasCanvas');
  if (!canvas) return;
  var shell = document.getElementById('xmasShell');
  var currentName = document.getElementById('xmasCurrent');
  var dotsBox = document.getElementById('xmasDots');
  var flatBox = document.getElementById('xmasFlat');
  var modal = document.getElementById('xmasModal');
  var modalMedia = document.getElementById('xmMedia');
  var modalTitle = document.getElementById('xmTitle');
  var modalCat = document.getElementById('xmCat');
  var modalDesc = document.getElementById('xmDesc');
  var modalLink = document.getElementById('xmLink');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 礼物盒围挂位置（角度 / 半径 / 高度 / 缩放）：贴合更高大树冠的外缘，尺寸与树形成协调比例
  var POS = [
    { ang: 0.15,  r: 2.62, y: -1.95, s: 0.74 },
    { ang: 1.95,  r: 2.56, y: -1.88, s: 0.72 },
    { ang: 3.75,  r: 2.64, y: -1.98, s: 0.74 },
    { ang: 5.40,  r: 2.52, y: -1.90, s: 0.70 },
    { ang: 0.95,  r: 1.82, y: -0.25, s: 0.62 },
    { ang: 2.95,  r: 1.78, y: -0.18, s: 0.62 },
    { ang: 4.85,  r: 1.76, y: -0.30, s: 0.60 },
    { ang: 1.85,  r: 1.10, y: 1.35,  s: 0.52 }
  ];

  /* ---------- 当前礼物 & 圆点 ---------- */
  var current = 0;
  function setCurrent(i, focus) {
    current = (i + N) % N;
    if (currentName) currentName.textContent = String(current + 1).padStart(2, '0') + ' · ' + GIFTS[current].title;
    dots.forEach(function (d, k) {
      d.classList.toggle('active', k === current);
      d.setAttribute('aria-selected', k === current ? 'true' : 'false');
    });
    if (focus && has3d) focusGift(current);
  }
  var dots = [];
  GIFTS.forEach(function (g, i) {
    var d = document.createElement('button');
    d.className = 'xmas-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', '礼物 ' + (i + 1) + '：' + g.title);
    d.addEventListener('click', function () { setCurrent(i, true); });
    dotsBox.appendChild(d);
    dots.push(d);
  });

  /* ---------- 礼物弹窗 ---------- */
  var openGiftIdx = 0;
  function showModal(idx) {
    openGiftIdx = (idx + N) % N;
    var g = GIFTS[openGiftIdx];
    modalMedia.innerHTML = '';
    if (g.img) {
      var im = document.createElement('img');
      im.src = g.img; im.alt = g.title;
      modalMedia.appendChild(im);
      if (g.video) {
        var play = document.createElement('span');
        play.className = 'xm-play';
        play.textContent = '▶ 动态影像';
        modalMedia.appendChild(play);
      }
    } else {
      var card = document.createElement('div');
      card.className = 'xm-glyph';
      card.textContent = g.glyph;
      modalMedia.appendChild(card);
    }
    modalTitle.textContent = g.title;
    modalCat.textContent = g.cat;
    modalDesc.textContent = g.desc;
    modalLink.setAttribute('href', g.href);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.hidden = true;
    modalMedia.innerHTML = '';
    document.body.style.overflow = '';
    if (giftObjs[openGiftIdx]) giftObjs[openGiftIdx].openT = 0;
  }
  document.getElementById('xmClose').addEventListener('click', closeModal);
  var xmStay = document.getElementById('xmStay');
  if (xmStay) xmStay.addEventListener('click', closeModal);
  document.getElementById('xmLink').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') showModal(openGiftIdx - 1);
    else if (e.key === 'ArrowRight') showModal(openGiftIdx + 1);
  });

  /* ---------- 平面降级礼物墙 ---------- */
  function buildFlat() {
    flatBox.innerHTML = '';
    GIFTS.forEach(function (g, i) {
      var card = document.createElement('button');
      card.className = 'xmas-flat-card';
      card.innerHTML =
        '<span class="xfc-ribbon" aria-hidden="true"></span>' +
        '<span class="xfc-glyph">' + (g.glyph || '✦') + '</span>' +
        '<span class="xfc-no">礼物 ' + String(i + 1).padStart(2, '0') + '</span>' +
        '<strong class="xfc-title">' + g.title + '</strong>' +
        '<span class="xfc-cat">' + g.cat + '</span>';
      card.addEventListener('click', function () { setCurrent(i, false); showModal(i); });
      flatBox.appendChild(card);
    });
  }
  buildFlat();

  /* ---------- WebGL 检测 ---------- */
  var has3d = false;
  try {
    var test = document.createElement('canvas');
    has3d = !!(window.THREE && (test.getContext('webgl') || test.getContext('experimental-webgl')));
  } catch (e) { has3d = false; }

  var renderer, scene, camera, treeGroup, giftObjs = [], starSprites = [], snow, topStar;
  var targetRotY = 0, rotY = 0, autoSpin = !reduceMotion, pauseSpinUntil = 0;
  // 相机俯仰（弧度）：0 = 平视，正值 = 升高俯视，负值 = 略仰视
  var tilt = 0.12, tiltTarget = 0.12;
  var TILT_MIN = -0.12, TILT_MAX = 0.78;
  var CAM_DIST = 12.6, CAM_TARGET_Y = 0.35;
  var raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function getHeight() { return canvas.clientHeight || (window.innerWidth <= 768 ? 480 : 620); }

  if (!has3d) {
    canvas.classList.add('is-hidden');
    flatBox.classList.remove('is-hidden');
    var vt = document.getElementById('xmasViewtag'); if (vt) vt.textContent = '平面礼物墙';
    var hint = document.getElementById('xmasHint'); if (hint) hint.textContent = '点击礼物盒拆开作品 →';
    ['xmasPrev', 'xmasNext'].forEach(function (id) {
      var e = document.getElementById(id); if (e) e.classList.add('is-hidden');
    });
    setCurrent(0, false);
    return;
  }
  // 延迟到圣诞树接近视口时再初始化，避免拖慢首页首屏；之后仅在树可见时才逐帧渲染
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    init3d();
  }
  if ('IntersectionObserver' in window) {
    var bootIo = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (es[i].isIntersecting) { bootIo.disconnect(); boot(); break; }
      }
    }, { rootMargin: '520px 0px' });
    bootIo.observe(shell);
  } else {
    boot();
  }

  /* ---------- 程序化贴图 ---------- */

  // 松枝：一根带密集针叶的羽毛状枝条（根部在左侧）
  function makeBranchTexture() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    var g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    // 主枝
    g.strokeStyle = '#3A3520';
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(14, 160);
    g.quadraticCurveTo(240, 154, 500, 160);
    g.stroke();
    // 密集松针：沿主枝两侧向外放射，越靠尖端越短，层次更厚
    var seed = 1337;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < 620; i++) {
      var t = Math.pow(rnd(), 0.68);
      var bx = 20 + t * 476;
      var side = rnd() < 0.5 ? -1 : 1;
      var taper = 1 - t * 0.62;
      var len = (64 + rnd() * 74) * taper;
      var spread = (0.52 + rnd() * 0.62) * side;
      var ex = bx + len * (0.68 + rnd() * 0.30);
      var ey = 160 + Math.sin(spread) * len + (rnd() - 0.5) * 12;
      var light = Math.round(34 + rnd() * 48 + (1 - t) * 10);
      g.strokeStyle = 'rgba(' + Math.round(14 + rnd() * 24) + ',' + light + ',' + Math.round(24 + rnd() * 26) + ',' + (0.78 + rnd() * 0.22) + ')';
      g.lineWidth = 1.8 + rnd() * 2.0;
      g.beginPath();
      g.moveTo(bx, 160);
      g.quadraticCurveTo((bx + ex) / 2, (160 + ey) / 2 - side * 8, ex, ey);
      g.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // 树皮
  function makeBarkTexture() {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#5C402C';
    g.fillRect(0, 0, 128, 256);
    var seed = 79;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < 260; i++) {
      var x = rnd() * 128, y = rnd() * 256, h = 14 + rnd() * 46;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(40,26,16,.45)' : 'rgba(130,96,64,.35)';
      g.lineWidth = 1 + rnd() * 2.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 5, y + h); g.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // 包装纸纹理
  function makeWrapTexture(pattern) {
    var c = document.createElement('canvas');
    c.width = c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(0,0,0,.09)';
    g.fillStyle = 'rgba(0,0,0,.08)';
    if (pattern === 'stripe') {
      g.lineWidth = 6;
      for (var i = -256; i < 512; i += 26) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
      }
    } else if (pattern === 'dot') {
      for (var y = 16; y < 256; y += 32) {
        for (var x = 16; x < 256; x += 32) {
          g.beginPath(); g.arc(x + (y % 64 ? 16 : 0), y, 3.5, 0, Math.PI * 2); g.fill();
        }
      }
    } else {
      g.lineWidth = 2;
      for (var k = 0; k < 256; k += 24) {
        g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.stroke();
        g.beginPath(); g.moveTo(0, k); g.lineTo(256, k); g.stroke();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  // 星星辉光
  function glowTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,236,170,.95)');
    grad.addColorStop(0.28, 'rgba(240,190,90,.45)');
    grad.addColorStop(1, 'rgba(240,190,90,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  function starShape(outer, inner, points) {
    var s = new THREE.Shape();
    for (var i = 0; i < points * 2; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = i * Math.PI / points - Math.PI / 2;
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }

  /* ---------- 写实礼物盒 ---------- */
  function makeGift(g, i) {
    var grp = new THREE.Group();
    var s = POS[i].s;
    var wrapTex = makeWrapTexture(g.pattern);
    var wrapMat = new THREE.MeshStandardMaterial({
      color: g.wrap, map: wrapTex, roughness: 0.72, metalness: 0.04
    });
    var ribMat = new THREE.MeshStandardMaterial({
      color: g.ribbon, roughness: 0.28, metalness: 0.45
    });
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.66 * s, 0.56 * s, 0.66 * s), wrapMat);
    body.position.y = -0.05 * s;
    body.castShadow = true; body.receiveShadow = true;
    var lid = new THREE.Mesh(new THREE.BoxGeometry(0.72 * s, 0.14 * s, 0.72 * s), wrapMat);
    lid.position.y = 0.29 * s;
    lid.castShadow = true; lid.receiveShadow = true;
    var rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.13 * s, 0.72 * s, 0.74 * s), ribMat);
    rib1.position.y = 0.02 * s; rib1.castShadow = true;
    var rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.74 * s, 0.72 * s, 0.13 * s), ribMat);
    rib2.position.y = 0.02 * s; rib2.castShadow = true;
    // 缎带蝴蝶结：双环 + 结 + 飘带
    var bowL = new THREE.Mesh(new THREE.TorusGeometry(0.12 * s, 0.032 * s, 8, 18), ribMat);
    bowL.position.set(-0.10 * s, 0.42 * s, 0); bowL.rotation.y = Math.PI / 2; bowL.rotation.z = 0.35;
    var bowR = new THREE.Mesh(new THREE.TorusGeometry(0.12 * s, 0.032 * s, 8, 18), ribMat);
    bowR.position.set(0.10 * s, 0.42 * s, 0); bowR.rotation.y = Math.PI / 2; bowR.rotation.z = -0.35;
    var knot = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 12, 10), ribMat);
    knot.position.set(0, 0.40 * s, 0);
    [bowL, bowR, knot].forEach(function (m) { m.castShadow = true; });
    grp.add(body, lid, rib1, rib2, bowL, bowR, knot);
    grp.position.set(Math.sin(POS[i].ang) * POS[i].r, POS[i].y, Math.cos(POS[i].ang) * POS[i].r);
    grp.rotation.y = POS[i].ang;
    grp.traverse(function (o) { if (o.isMesh) o.userData.giftIndex = i; });
    treeGroup.add(grp);
    return { group: grp, lid: lid, openT: 0, baseY: POS[i].y, s: s };
  }

  function focusGift(i) {
    var a = POS[i].ang;
    var base = -a;
    var k = Math.round((rotY - base) / (Math.PI * 2));
    targetRotY = base + k * Math.PI * 2;
    pauseSpinUntil = performance.now() + 4500;
  }

  function pick(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    var targets = [];
    giftObjs.forEach(function (o) { o.group.traverse(function (m) { if (m.isMesh) targets.push(m); }); });
    var hits = raycaster.intersectObjects(targets, false);
    if (hits.length) {
      var idx = hits[0].object.userData.giftIndex;
      setCurrent(idx, false);
      giftObjs[idx].openT = 1;
      showModal(idx);
      return true;
    }
    return false;
  }

  function init3d() {
    var isMobile = window.innerWidth <= 768;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 768 ? 1.5 : 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(canvas.clientWidth || 960, getHeight(), false);
    } catch (e) {
      canvas.classList.add('is-hidden');
      flatBox.classList.remove('is-hidden');
      var vt2 = document.getElementById('xmasViewtag'); if (vt2) vt2.textContent = '平面礼物墙';
      setCurrent(0, false);
      return;
    }
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(46, (canvas.clientWidth || 960) / getHeight(), 0.1, 100);
    function applyCamera() {
      camera.position.set(0, CAM_TARGET_Y + Math.sin(tilt) * CAM_DIST, Math.cos(tilt) * CAM_DIST);
      camera.lookAt(0, CAM_TARGET_Y, 0);
    }
    applyCamera();

    // 光照：半球环境光 + 主平行光（投影）+ 暖色补光
    scene.add(new THREE.HemisphereLight(0xFFF6E2, 0x2B241B, 0.72));
    var dir = new THREE.DirectionalLight(0xFFF0CE, 1.25);
    dir.position.set(6, 12, 8);
    dir.castShadow = true;
    dir.shadow.mapSize.set(isMobile ? 512 : 768, isMobile ? 512 : 768);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 32;
    dir.shadow.camera.left = -7; dir.shadow.camera.right = 7;
    dir.shadow.camera.top = 9; dir.shadow.camera.bottom = -6;
    dir.shadow.bias = -0.0005;
    scene.add(dir);
    var warm = new THREE.PointLight(0xFFB85C, 0.9, 18);
    warm.position.set(-4, 1.5, 5);
    scene.add(warm);

    treeGroup = new THREE.Group();
    scene.add(treeGroup);

    // 树干（带树皮纹理）
    var bark = makeBarkTexture();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.38, 1.6, 16),
      new THREE.MeshStandardMaterial({ map: bark, roughness: 0.95, metalness: 0 })
    );
    trunk.position.y = -2.65;
    trunk.castShadow = true; trunk.receiveShadow = true;
    treeGroup.add(trunk);

    // 松针枝条：分层螺旋排布，形成蓬松真实的树冠
    var branchTex = makeBranchTexture();
    var branchGeo = new THREE.PlaneGeometry(1, 0.62);
    // 共享材质池：避免每根枝条单独建材质，显著降低渲染与内存开销
    var branchMats = [0.72, 0.78, 0.84, 0.90].map(function (tint) {
      return new THREE.MeshStandardMaterial({
        map: branchTex, color: new THREE.Color().setRGB(tint * 0.92, tint, tint * 0.94),
        transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
        roughness: 0.88, metalness: 0
      });
    });
    // 所有松针片以 InstancedMesh 实例化渲染：4 个材质分组 = 4 次绘制，树冠茂密也不卡
    var instLists = [[], [], [], []];
    var dummy = new THREE.Object3D();
    var mLocal = new THREE.Matrix4(), mDroop = new THREE.Matrix4(), mPivot = new THREE.Matrix4();
    function addBranch(y, a, droopZ, len, coef, rx, rz, list) {
      dummy.position.set(len * 0.5, 0, 0);
      dummy.rotation.set(rx, 0, rz);
      dummy.scale.set(len, len * coef, 1);
      dummy.updateMatrix();
      mLocal.copy(dummy.matrix);
      mDroop.makeRotationZ(droopZ);
      mPivot.makeRotationY(a);
      mPivot.setPosition(0, y, 0);
      list.push(new THREE.Matrix4().copy(mDroop).multiply(mLocal).premultiply(mPivot));
    }
    var LAYERS = isMobile ? 14 : 22;
    var yBottom = -2.45, yTop = 3.35;
    for (var l = 0; l < LAYERS; l++) {
      var f = l / (LAYERS - 1);
      var y = yBottom + f * (yTop - yBottom);
      var maxR = 3.35 * Math.pow(1 - f, 0.82) + 0.22;
      var perLayer = Math.max(6, Math.round((isMobile ? 11 : 19) * (1 - f * 0.36)));
      for (var m = 0; m < perLayer; m++) {
        var a = (m / perLayer) * Math.PI * 2 + l * 0.48;
        var len = maxR * (0.86 + ((l * 7 + m * 3) % 10) / 50);
        var list = instLists[(l * 5 + m * 11) % instLists.length]; // 深浅变化分组
        var droopZ = -0.20 - f * 0.12;
        // 每根枝条两片交叉倾斜的松针面：正面可见针叶宽面，树冠饱满不单薄
        addBranch(y, a, droopZ, len, 0.94, -1.24, 0.09, list);
        addBranch(y, a, droopZ, len, 0.84, -1.90, -0.09, list);
      }
    }
    instLists.forEach(function (list, mi) {
      if (!list.length) return;
      var inst = new THREE.InstancedMesh(branchGeo, branchMats[mi], list.length);
      for (var k = 0; k < list.length; k++) inst.setMatrixAt(k, list[k]);
      inst.instanceMatrix.needsUpdate = true;
      inst.frustumCulled = false;
      inst.castShadow = false;
      inst.receiveShadow = false;
      treeGroup.add(inst);
    });

    // 树顶金属五角星
    topStar = new THREE.Mesh(
      new THREE.ExtrudeGeometry(starShape(0.42, 0.17, 5), {
        depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2
      }),
      new THREE.MeshStandardMaterial({
        color: 0xE8B84B, metalness: 0.82, roughness: 0.22,
        emissive: 0x8A5E14, emissiveIntensity: 0.45
      })
    );
    topStar.position.set(0, 3.62, 0);
    topStar.castShadow = true;
    treeGroup.add(topStar);
    var topGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    topGlow.scale.set(1.8, 1.8, 1);
    topGlow.position.set(0, 3.62, 0);
    treeGroup.add(topGlow);

    // 暖色小灯串（分布于树冠，带光晕）
    var glow = glowTexture();
    var lightColors = [0xFFE09A, 0xFFC46B, 0xFFF2D0, 0xF0826B];
    var lampCount = isMobile ? 38 : 68;
    for (var q = 0; q < lampCount; q++) {
      var tq = q / lampCount;
      var ly = -2.15 + tq * 5.35;
      var lmaxR = 3.1 * Math.pow(1 - tq, 0.92) + 0.20;
      var la = q * 2.39996;
      var lr = lmaxR * (0.88 + (q % 4) * 0.03);
      var col = lightColors[q % lightColors.length];
      var bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 8),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4, roughness: 0.3 })
      );
      bulb.position.set(Math.sin(la) * lr, ly, Math.cos(la) * lr);
      treeGroup.add(bulb);
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow, color: col, transparent: true, opacity: 0.55,
        depthWrite: false, blending: THREE.AdditiveBlending
      }));
      halo.position.copy(bulb.position);
      halo.scale.set(0.34, 0.34, 1);
      halo.userData.phase = q * 0.7;
      treeGroup.add(halo);
      starSprites.push(halo);
    }

    // 礼物盒
    GIFTS.forEach(function (g, i) { giftObjs.push(makeGift(g, i)); });

    // 雪地底座（接收真实投影）
    var snowTex = makeWrapTexture('dot');
    var ground = new THREE.Mesh(
      new THREE.CylinderGeometry(3.95, 4.05, 0.24, 64),
      new THREE.MeshStandardMaterial({ color: 0xF4EEE2, bumpMap: snowTex, bumpScale: 0.02, roughness: 0.92, metalness: 0 })
    );
    ground.position.y = -3.36;
    ground.receiveShadow = true;
    scene.add(ground);
    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.0, 0.05, 10, 80),
      new THREE.MeshStandardMaterial({ color: 0xC49A52, metalness: 0.75, roughness: 0.3 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -3.24;
    scene.add(rim);

    // 柔和飘雪
    var snowCount = isMobile ? 55 : 110;
    var sPos = new Float32Array(snowCount * 3);
    for (var j = 0; j < snowCount; j++) {
      sPos[j * 3] = (Math.random() - 0.5) * 15;
      sPos[j * 3 + 1] = (Math.random() - 0.5) * 9.5;
      sPos[j * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    snow = new THREE.Points(sGeo, new THREE.PointsMaterial({
      color: 0xFFF8E8, size: 0.06, transparent: true, opacity: 0.68, depthWrite: false
    }));
    scene.add(snow);

    /* ---------- 拖拽旋转（水平转动 + 垂直俯仰） ---------- */
    var dragging = false, moved = false, startX = 0, startY = 0, startRot = 0, startTilt = 0;
    function down(x, y) {
      dragging = true; moved = false;
      startX = x; startY = y;
      startRot = targetRotY; startTilt = tiltTarget;
      autoSpin = false;
    }
    function move(x, y) {
      if (!dragging) return;
      var dx = x - startX, dy = y - startY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
      targetRotY = startRot + dx * 0.008;
      tiltTarget = Math.max(TILT_MIN, Math.min(TILT_MAX, startTilt + dy * 0.0045));
    }
    function up(x, y) {
      if (!dragging) return;
      dragging = false;
      if (!moved) pick(x, y);
      else pauseSpinUntil = performance.now() + 3500;
    }
    canvas.addEventListener('mousedown', function (e) { down(e.clientX, e.clientY); });
    window.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); });
    window.addEventListener('mouseup', function (e) { if (dragging) up(e.clientX, e.clientY); });
    canvas.addEventListener('touchstart', function (e) { if (e.touches[0]) down(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    canvas.addEventListener('touchmove', function (e) {
      if (e.touches[0]) { move(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); }
    }, { passive: false });
    canvas.addEventListener('touchend', function (e) { if (e.changedTouches[0]) up(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });

    document.getElementById('xmasPrev').addEventListener('click', function () { setCurrent(current - 1, true); });
    document.getElementById('xmasNext').addEventListener('click', function () { setCurrent(current + 1, true); });

    function inView() {
      var r = shell.getBoundingClientRect();
      return r.top < window.innerHeight * 0.9 && r.bottom > window.innerHeight * 0.1;
    }
    document.addEventListener('keydown', function (e) {
      if (modal.hidden && inView()) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); setCurrent(current - 1, true); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); setCurrent(current + 1, true); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); tiltTarget = Math.min(TILT_MAX, tiltTarget + 0.09); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); tiltTarget = Math.max(TILT_MIN, tiltTarget - 0.09); }
      }
    });

    window.addEventListener('resize', function () {
      var w = canvas.clientWidth || 960, h = getHeight();
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 768 ? 1.5 : 2));
      renderer.setSize(w, h, false);
    });

    /* ---------- 渲染循环：只在圣诞树可见时逐帧绘制，离开视口自动休眠 ---------- */
    var t = 0, lastNow = 0, onScreen = true, running = false;
    function frame(now) {
      if (!onScreen) { running = false; return; }
      var dt = (now - lastNow) / 1000;
      lastNow = now;
      if (dt > 0.1) dt = 0.1; // 切回页面 / 重新可见时不跳帧
      t += dt;
      if (autoSpin && !dragging && now > pauseSpinUntil) targetRotY += 0.0018;
      rotY += (targetRotY - rotY) * 0.10;
      treeGroup.rotation.y = rotY;
      tilt += (tiltTarget - tilt) * 0.10;
      applyCamera();
      topStar.rotation.z = Math.sin(t * 1.1) * 0.05;
      topStar.rotation.y = t * 0.5;
      // 灯串呼吸闪烁
      starSprites.forEach(function (sp) {
        sp.material.opacity = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.0 + sp.userData.phase));
      });
      // 礼物盒开盖 / 高亮脉动
      giftObjs.forEach(function (o, i) {
        if (o.openT > 0 && !modal.hidden && openGiftIdx === i) {
          o.lid.position.y = (0.29 + 0.36 * o.openT) * o.s;
          o.lid.rotation.z = -0.5 * o.openT;
          o.lid.position.x = 0.22 * o.s * o.openT;
        } else {
          o.lid.position.y = 0.29 * o.s;
          o.lid.rotation.z = 0;
          o.lid.position.x = 0;
        }
        var pulse = (i === current && modal.hidden && !reduceMotion) ? Math.sin(t * 3) * 0.035 : 0;
        o.group.position.y = o.baseY + pulse;
      });
      // 飘雪
      if (snow) {
        var arr = snow.geometry.attributes.position.array;
        for (var k = 0; k < arr.length; k += 3) {
          arr[k + 1] -= 0.007 + (k % 7) * 0.0005;
          arr[k] += Math.sin(t + k) * 0.0014;
          if (arr[k + 1] < -3.8) arr[k + 1] = 4.8;
        }
        snow.geometry.attributes.position.needsUpdate = true;
      }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    function wake() {
      if (running) return;
      running = true;
      lastNow = performance.now();
      requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) {
      var visIo = new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        if (onScreen) wake();
      }, { threshold: 0.02 });
      visIo.observe(shell);
    }
    setCurrent(0, false);
    wake();
  }
})();
