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

  /* ---------- 作品分类筛选 ---------- */
  var filterBtns = document.querySelectorAll('[data-filter]');
  var workCards = document.querySelectorAll('[data-category]');
  if (filterBtns.length && workCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        workCards.forEach(function (card) {
          var show = cat === 'all' || card.getAttribute('data-category') === cat;
          card.hidden = !show;
        });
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
})();
