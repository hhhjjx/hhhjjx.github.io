/* ============================================================
   圣诞树 · 3D 立体交互作品展（Three.js 原生 + 平面降级）
   红绿配色，星星点缀，礼物盒点开是一个个作品
   ============================================================ */
(function () {
  'use strict';

  var GIFTS = [
    { title: '《活着》一分钟解读', cat: '视频 · 名著解读', desc: '余华《活着》的短视频策划：选题、12 镜头分镜到 AI 生图与成片合成。', href: 'index02.html', glyph: '活', color: 0xB23A2E, ribbon: 0xE3B25C },
    { title: '我的个人灵感库', cat: '交互设计 · 灵感管理', desc: '带分类导航、关键词搜索与卡片浏览的个人灵感管理系统。', href: 'index03.html', glyph: '感', color: 0x2E6B4F, ribbon: 0xE3B25C },
    { title: '谁定义了真相？', cat: '视觉设计 · 演示网页', desc: '从《喜鹊谋杀案》看新闻叙事与事实核查，8 页单文件交互演示。', href: 'index04.html', glyph: '真', color: 0xB23A2E, ribbon: 0xF4EDE0 },
    { title: '沉默的螺旋', cat: '交互设计 · 互动课堂', desc: '传播学互动教材：图文讲解、Canvas 动画微课与螺旋形成模拟器。', href: 'index05.html', glyph: '默', color: 0x1F5138, ribbon: 0xE3B25C },
    { title: '夕阳下的奔跑', cat: 'AI 图像 · 暖色插画', desc: '金色海岸与长影，用暖光讲一个关于陪伴的故事。', href: 'index01.html#ai-lab', img: 'assets/ai/beach-family.webp', color: 0xC04A3B, ribbon: 0xF4EDE0 },
    { title: '沧波碧天长', cat: 'AI 图像 · 诗意配图', desc: '为原创诗句生成的水母、锦鲤与珠贝共游的深海画面。', href: 'index01.html#ai-lab', img: 'assets/ai/jellyfish-poem.webp', color: 0x2E6B4F, ribbon: 0xE3B25C },
    { title: '窗下读书', cat: 'AI 图像 · 国风工笔', desc: '竹影与远山之间，用淡彩工笔留住一个安静的下午。', href: 'index01.html#ai-lab', img: 'assets/ai/reading-lady.webp', color: 0xB23A2E, ribbon: 0xE3B25C },
    { title: 'AI 动态影像', cat: 'AIGC · 动态影像', desc: '一段 15 秒的 AI 生成短片，练习画面到动态叙事的转化。', href: 'index01.html#ai-lab', img: 'assets/ai/beach-family.webp', video: true, color: 0x1F5138, ribbon: 0xF4EDE0 }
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

  // 礼物盒在树上的分布（角度 / 半径 / 高度 / 缩放）
  var POS = [
    { ang: -0.25, r: 2.35, y: -1.15, s: 1.05 },
    { ang: 1.85,  r: 2.30, y: -1.10, s: 1.02 },
    { ang: 3.85,  r: 2.38, y: -1.18, s: 1.06 },
    { ang: 0.75,  r: 1.82, y: 0.05,  s: 0.92 },
    { ang: 2.75,  r: 1.85, y: 0.10,  s: 0.92 },
    { ang: 4.75,  r: 1.80, y: 0.02,  s: 0.90 },
    { ang: 1.45,  r: 1.20, y: 1.18,  s: 0.78 },
    { ang: 4.05,  r: 1.18, y: 1.22,  s: 0.78 }
  ];
  var stepAng = function (i) { return POS[i].ang; };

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
  document.getElementById('xmLink').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') showModal(openGiftIdx - 1);
    else if (e.key === 'ArrowRight') showModal(openGiftIdx + 1);
  });

  /* ---------- 平面降级礼物卡 ---------- */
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

  var renderer, scene, camera, treeGroup, giftObjs = [], starSprites = [], snow;
  var targetRotY = 0, rotY = 0, autoSpin = !reduceMotion, pauseSpinUntil = 0;
  var raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function getHeight() { return window.innerWidth <= 768 ? 400 : 520; }

  if (!has3d) {
    canvas.classList.add('is-hidden');
    flatBox.classList.remove('is-hidden');
    var vt = document.getElementById('xmasViewtag'); if (vt) vt.textContent = '平面礼物墙';
    var hint = document.getElementById('xmasHint'); if (hint) hint.textContent = '点击礼物盒拆开作品 →';
    var prev = document.getElementById('xmasPrev'), next = document.getElementById('xmasNext');
    if (prev) prev.classList.add('is-hidden');
    if (next) next.classList.add('is-hidden');
    setCurrent(0, false);
    return;
  }
  init3d();

  /* ---------- 纹理工具 ---------- */
  function starTexture(color, glow) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var cx = 64, cy = 64;
    var grad = g.createRadialGradient(cx, cy, 4, cx, cy, 62);
    grad.addColorStop(0, glow || 'rgba(232,184,75,.55)');
    grad.addColorStop(1, 'rgba(232,184,75,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = color || '#E8B84B';
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 - Math.PI / 2;
      var r = i % 2 === 0 ? 34 : 12;
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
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

  /* ---------- 礼物盒 ---------- */
  function makeGift(g, i) {
    var grp = new THREE.Group();
    var s = POS[i].s;
    var bodyMat = new THREE.MeshLambertMaterial({ color: g.color });
    var lidMat = new THREE.MeshLambertMaterial({ color: g.color });
    var ribMat = new THREE.MeshLambertMaterial({ color: g.ribbon });
    var body = new THREE.Mesh(new THREE.BoxGeometry(0.62 * s, 0.52 * s, 0.62 * s), bodyMat);
    body.position.y = -0.06 * s;
    var lid = new THREE.Mesh(new THREE.BoxGeometry(0.68 * s, 0.13 * s, 0.68 * s), lidMat);
    lid.position.y = 0.26 * s;
    var rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.66 * s, 0.70 * s), ribMat);
    rib1.position.y = 0.01 * s;
    var rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.70 * s, 0.66 * s, 0.14 * s), ribMat);
    rib2.position.y = 0.01 * s;
    // 蝴蝶结（两个小球 + 中心结）
    var bow = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 12, 10), ribMat);
    bow.position.set(0, 0.36 * s, 0);
    bow.scale.set(1.5, 0.7, 1);
    var knot = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 10, 8), ribMat);
    knot.position.set(0, 0.36 * s, 0);
    grp.add(body, lid, rib1, rib2, bow, knot);
    grp.position.set(Math.sin(POS[i].ang) * POS[i].r, POS[i].y, Math.cos(POS[i].ang) * POS[i].r);
    grp.rotation.y = POS[i].ang;
    grp.traverse(function (o) { if (o.isMesh) o.userData.giftIndex = i; });
    treeGroup.add(grp);
    return { group: grp, lid: lid, openT: 0, baseY: POS[i].y, s: s };
  }

  function focusGift(i) {
    var a = stepAng(i);
    // 求与当前 rotY 最接近的 -a + 2kπ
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
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.setSize(canvas.clientWidth || 960, getHeight(), false);
    } catch (e) {
      canvas.classList.add('is-hidden');
      flatBox.classList.remove('is-hidden');
      var vt2 = document.getElementById('xmasViewtag'); if (vt2) vt2.textContent = '平面礼物墙';
      setCurrent(0, false);
      return;
    }
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(48, (canvas.clientWidth || 960) / getHeight(), 0.1, 100);
    camera.position.set(0, 0.45, 9.6);
    camera.lookAt(0, 0.35, 0);

    scene.add(new THREE.AmbientLight(0xFBF7EF, 0.55));
    var dir = new THREE.DirectionalLight(0xFFF3D6, 0.62);
    dir.position.set(4, 8, 6);
    scene.add(dir);
    var warm = new THREE.PointLight(0xE8B84B, 0.35, 20);
    warm.position.set(-3, 2, 5);
    scene.add(warm);

    treeGroup = new THREE.Group();
    scene.add(treeGroup);

    // 树干
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.32, 1.05, 12),
      new THREE.MeshLambertMaterial({ color: 0x6B4B33, flatShading: true })
    );
    trunk.position.y = -2.45;
    treeGroup.add(trunk);

    // 三层松树（折纸感 flatShading）
    var tiers = [
      { r: 2.55, h: 2.35, y: -0.95, c: 0x245840 },
      { r: 1.98, h: 2.10, y: 0.42, c: 0x2E6B4F },
      { r: 1.38, h: 1.85, y: 1.62, c: 0x367A5B }
    ];
    tiers.forEach(function (t) {
      var cone = new THREE.Mesh(
        new THREE.ConeGeometry(t.r, t.h, 9),
        new THREE.MeshLambertMaterial({ color: t.c, flatShading: true })
      );
      cone.position.y = t.y;
      cone.rotation.y = Math.PI / 9;
      treeGroup.add(cone);
    });

    // 树顶大星星
    var topStar = new THREE.Mesh(
      new THREE.ExtrudeGeometry(starShape(0.44, 0.19, 5), { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }),
      new THREE.MeshLambertMaterial({ color: 0xE8B84B, emissive: 0x6B4A12, emissiveIntensity: 0.35 })
    );
    topStar.position.set(0, 2.95, 0);
    treeGroup.add(topStar);

    // 枝头小星星点缀（Sprite，闪烁）
    var texStar = starTexture('#E8B84B', 'rgba(232,184,75,.5)');
    var texStarWarm = starTexture('#FFF3D6', 'rgba(255,243,214,.45)');
    for (var i = 0; i < 30; i++) {
      var t = i / 30;
      var y = -1.9 + t * 4.55;
      var maxR = y < -0.2 ? 2.45 : (y < 1.0 ? 1.9 : (y < 2.2 ? 1.3 : 0.5));
      var a = i * 2.39996; // 黄金角分布
      var r = maxR * (0.65 + (i % 5) * 0.075);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: i % 3 === 0 ? texStarWarm : texStar,
        transparent: true, opacity: 0.85, depthWrite: false
      }));
      sp.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      var sz = 0.28 + (i % 4) * 0.06;
      sp.scale.set(sz, sz, 1);
      sp.userData.phase = i * 0.8;
      treeGroup.add(sp);
      starSprites.push(sp);
    }

    // 礼物盒
    GIFTS.forEach(function (g, i) { giftObjs.push(makeGift(g, i)); });

    // 底座圆盘 + 同心圆
    var base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.95, 3.05, 0.14, 48),
      new THREE.MeshLambertMaterial({ color: 0xEFE5D2, flatShading: true })
    );
    base.position.y = -2.98;
    scene.add(base);
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xB23A2E, side: THREE.DoubleSide, transparent: true, opacity: 0.22 });
    var ring = new THREE.Mesh(new THREE.RingGeometry(3.25, 3.28, 80), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -2.9;
    scene.add(ring);

    // 飘雪粒子
    var snowCount = 90;
    var sPos = new Float32Array(snowCount * 3);
    for (var j = 0; j < snowCount; j++) {
      sPos[j * 3] = (Math.random() - 0.5) * 11;
      sPos[j * 3 + 1] = (Math.random() - 0.5) * 7;
      sPos[j * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    snow = new THREE.Points(sGeo, new THREE.PointsMaterial({
      color: 0xFFF8E8, size: 0.075, transparent: true, opacity: 0.75, depthWrite: false
    }));
    scene.add(snow);

    /* ---------- 拖拽旋转 ---------- */
    var dragging = false, moved = false, startX = 0, startRot = 0;
    function down(x) { dragging = true; moved = false; startX = x; startRot = targetRotY; autoSpin = false; }
    function move(x) {
      if (!dragging) return;
      var dx = x - startX;
      if (Math.abs(dx) > 6) moved = true;
      targetRotY = startRot + dx * 0.008;
    }
    function up(x, y) {
      if (!dragging) return;
      dragging = false;
      if (!moved) pick(x, y);
      else pauseSpinUntil = performance.now() + 3500;
    }
    canvas.addEventListener('mousedown', function (e) { down(e.clientX); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); });
    window.addEventListener('mouseup', function (e) { if (dragging) up(e.clientX, e.clientY); });
    canvas.addEventListener('touchstart', function (e) { if (e.touches[0]) down(e.touches[0].clientX); }, { passive: true });
    canvas.addEventListener('touchmove', function (e) {
      if (e.touches[0]) { move(e.touches[0].clientX); e.preventDefault(); }
    }, { passive: false });
    canvas.addEventListener('touchend', function (e) { if (e.changedTouches[0]) up(e.changedTouches[0].clientX); }, { passive: true });

    document.getElementById('xmasPrev').addEventListener('click', function () { setCurrent(current - 1, true); });
    document.getElementById('xmasNext').addEventListener('click', function () { setCurrent(current + 1, true); });

    function inView() {
      var r = shell.getBoundingClientRect();
      return r.top < window.innerHeight * 0.9 && r.bottom > window.innerHeight * 0.1;
    }
    document.addEventListener('keydown', function (e) {
      if (modal.hidden && inView() && !reduceMotion) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); setCurrent(current - 1, true); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); setCurrent(current + 1, true); }
      }
    });

    window.addEventListener('resize', function () {
      var w = canvas.clientWidth || 960, h = getHeight();
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    });

    /* ---------- 渲染循环 ---------- */
    var t0 = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      var t = (now - t0) / 1000;
      if (autoSpin && !dragging && now > pauseSpinUntil) targetRotY += 0.0022;
      rotY += (targetRotY - rotY) * 0.10;
      treeGroup.rotation.y = rotY;
      topStar.rotation.z = Math.sin(t * 1.2) * 0.08;
      topStar.rotation.y = t * 0.6;
      // 星星呼吸闪烁
      starSprites.forEach(function (sp) {
        sp.material.opacity = 0.55 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.2 + sp.userData.phase));
      });
      // 礼物盒开盖 / 呼吸弹跳
      giftObjs.forEach(function (o, i) {
        var open = o.openT;
        if (open > 0 && !modal.hidden && openGiftIdx === i) {
          o.lid.position.y = (0.26 + 0.34 * open) * o.s;
          o.lid.rotation.z = -0.5 * open;
          o.lid.position.x = 0.22 * o.s * open;
        } else {
          o.lid.position.y = 0.26 * o.s;
          o.lid.rotation.z = 0;
          o.lid.position.x = 0;
        }
        var pulse = (i === current && modal.hidden && !reduceMotion) ? Math.sin(t * 3) * 0.04 : 0;
        o.group.position.y = o.baseY + pulse;
      });
      // 飘雪
      if (snow) {
        var arr = snow.geometry.attributes.position.array;
        for (var k = 0; k < arr.length; k += 3) {
          arr[k + 1] -= 0.008 + (k % 7) * 0.0006;
          arr[k] += Math.sin(t + k) * 0.0015;
          if (arr[k + 1] < -3.3) arr[k + 1] = 3.4;
        }
        snow.geometry.attributes.position.needsUpdate = true;
      }
      renderer.render(scene, camera);
    }
    setCurrent(0, false);
    tick(performance.now());
  }
})();
