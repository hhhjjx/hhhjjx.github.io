/* ============================================================
   assignment5 · 共享交互脚本
   导航高亮 / 汉堡菜单 / 滚动入场 / 邮箱复制 / 作品筛选 / 返回顶部
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 移动端汉堡菜单 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // 点击链接后收起
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- 滚动入场动效 ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i, 6) * 60) + 'ms';
      io.observe(el);
    });
    // 兜底：滚动过快 / 打印 / 截图等未触发观察器的场景，仍保证内容可见
    window.setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }, 1500);
  }

  /* ---------- 当前导航高亮 ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-nav-section]'));
  var navItems = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[data-section]'));
  if (sections.length && navItems.length && 'IntersectionObserver' in window) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var id = e.target.id;
          navItems.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('data-section') === id);
          });
        }
      });
    }, { threshold: 0.35 });
    sections.forEach(function (s) { navIo.observe(s); });
  }

  /* ---------- 邮箱一键复制（含兜底） ---------- */
  var copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    var email = copyBtn.getAttribute('data-copy-email');
    var label = copyBtn.querySelector('.copy-label') || copyBtn;
    var original = label.textContent;
    function flash(msg, ok) {
      label.textContent = msg;
      copyBtn.classList.toggle('copied', !!ok);
      window.setTimeout(function () {
        label.textContent = original;
        copyBtn.classList.remove('copied');
      }, 2000);
    }
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () {
          flash('已复制 ✓', true);
        }).catch(function () { fallback(); });
      } else {
        fallback();
      }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          flash(ok ? '已复制 ✓' : '复制失败，请手动复制', ok);
        } catch (err) {
          flash('复制失败，请手动复制', false);
        }
      }
    });
  }

  /* ---------- 作品分类筛选（含结果计数） ---------- */
  var filterBtns = document.querySelectorAll('[data-filter]');
  var workCards = document.querySelectorAll('[data-category]');
  var filterCount = document.querySelector('.filter-count');
  if (filterBtns.length && workCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var shown = 0;
        workCards.forEach(function (card) {
          var show = cat === 'all' || card.getAttribute('data-category') === cat;
          card.hidden = !show;
          card.classList.toggle('is-hidden', !show);
          if (show) shown++;
        });
        if (filterCount) {
          var label = btn.textContent.replace(/\s*\(\d+\)\s*/, '').trim();
          filterCount.innerHTML = '当前显示 <b>' + shown + '</b> 件作品' +
            (cat === 'all' ? '' : '（分类：' + label + '）');
        }
      });
    });
  }

  /* ---------- 返回顶部 ---------- */
  var toTop = document.querySelector('[data-to-top]');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 滚动进度条 ---------- */
  var progress = document.querySelector('.scroll-progress');
  if (progress) {
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop || document.body.scrollTop) / max * 100 : 0;
      progress.style.width = Math.min(100, Math.max(0, pct)) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ---------- 时间线 details 展开：给父级加样式类 ---------- */
  document.querySelectorAll('.tl-item').forEach(function (item) {
    item.addEventListener('toggle', function () {
      item.classList.toggle('open', item.open);
    });
  });

  /* ---------- 作品翻页导览：点击 / 圆点 / 键盘 / 触摸滑动 ---------- */
  var stage = document.getElementById('flipStage');
  if (stage) {
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.flip-slide'));
    var dotsBox = document.getElementById('flipDots');
    var counter = document.getElementById('flipCount');
    var prevBtn = document.getElementById('flipPrev');
    var nextBtn = document.getElementById('flipNext');
    var idx = 0, total = slides.length;

    // 生成圆点
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'flip-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 件作品');
      dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      dot.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsBox.children);

    function go(n) {
      idx = (n + total) % total; // 循环翻页
      slides.forEach(function (s, i) {
        s.classList.toggle('active', i === idx);
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === idx);
        d.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      if (counter) counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { go(idx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(idx + 1); });

    // 键盘左右键（仅当导览在视口内时响应，避免干扰页面其它操作）
    document.addEventListener('keydown', function (e) {
      var lb = document.getElementById('lightbox');
      if (lb && !lb.hidden) return; // 灯箱打开时由其自身处理方向键
      var rect = stage.getBoundingClientRect();
      var inView = rect.top < window.innerHeight * 0.8 && rect.bottom > 0;
      if (!inView) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    });

    // 触摸滑动切换
    var startX = null, startY = null;
    stage.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1));
      startX = startY = null;
    }, { passive: true });
  }

  /* ---------- 详情页：键盘 / 滑动翻页 ---------- */
  var pager = document.querySelector('.pager');
  if (pager) {
    var prevLink = pager.querySelector('.page-nav.prev:not(.placeholder)');
    var nextLink = pager.querySelector('.page-nav.next:not(.placeholder)');
    // 键盘左右键翻页（忽略在链接/按钮上按方向键的默认值）
    document.addEventListener('keydown', function (e) {
      var target = e.target.tagName;
      if (target === 'INPUT' || target === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' && prevLink) { window.location.href = prevLink.href; }
      else if (e.key === 'ArrowRight' && nextLink) { window.location.href = nextLink.href; }
    });
    // 触摸横向滑动翻页
    var sx = null, sy = null;
    document.addEventListener('touchstart', function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0 && nextLink) window.location.href = nextLink.href;
        else if (dx > 0 && prevLink) window.location.href = prevLink.href;
      }
      sx = sy = null;
    }, { passive: true });
  }

  /* ---------- 星星点击彩蛋 ---------- */
  document.querySelectorAll('.star').forEach(function (star) {
    star.removeAttribute('aria-hidden');
    star.setAttribute('role', 'button');
    star.setAttribute('tabindex', '0');
    star.setAttribute('aria-label', '点亮星星');
    function spark() {
      if (star.classList.contains('burst')) return;
      star.classList.add('burst');
      // 生成几颗小星四散
      if (!reduceMotion) {
        var rect = star.getBoundingClientRect();
        for (var i = 0; i < 4; i++) {
          var s = document.createElement('span');
          s.className = 'doodle';
          s.textContent = i % 2 ? '✧' : '✦';
          s.style.cssText = 'position:fixed;left:' + (rect.left + rect.width / 2) + 'px;top:' +
            (rect.top + rect.height / 2) + 'px;font-size:14px;color:var(--seal);z-index:99;pointer-events:none;transition:all .7s ease-out;opacity:1';
          document.body.appendChild(s);
          (function (el, ang) {
            requestAnimationFrame(function () {
              var dx = Math.cos(ang) * 46, dy = Math.sin(ang) * 46;
              el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.4)';
              el.style.opacity = '0';
            });
          })(s, (Math.PI * 2 / 4) * i);
          window.setTimeout((function (el) { return function () { el.remove(); }; })(s), 800);
        }
      }
      window.setTimeout(function () { star.classList.remove('burst'); }, 650);
    }
    star.addEventListener('click', spark);
    star.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spark(); }
    });
  });
})();
