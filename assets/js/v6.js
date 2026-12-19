/* 舜王通信 v6 · 交互
   首屏五屏翻页 / 表单校验 / 进场动画 / 返回顶部 */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 首屏 ---------------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var slides = [].slice.call(hero.querySelectorAll('.hs'));
    var imgs = [].slice.call(hero.querySelectorAll('.hv-frame img'));
    var bars = [].slice.call(hero.querySelectorAll('.hv-d'));
    var count = hero.querySelector('.hv-count');
    var total = slides.length;
    var cur = 0;
    var timer = null;
    var paused = false;

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function paint() {
      slides.forEach(function (el, i) { el.classList.toggle('is-on', i === cur); });
      imgs.forEach(function (el, i) { el.classList.toggle('is-on', i === cur); });
      bars.forEach(function (el, i) {
        var on = i === cur;
        el.classList.toggle('is-done', i < cur);
        if (on) {
          el.classList.remove('is-on');
          void el.offsetWidth;
          el.classList.add('is-on');
        } else {
          el.classList.remove('is-on');
        }
      });
      if (count) count.textContent = pad(cur + 1) + ' / ' + pad(total);
    }

    function go(i) {
      cur = (i + total) % total;
      paint();
      restart();
    }

    function restart() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (reduce || paused) return;
      timer = setTimeout(function () { go(cur + 1); }, 7000);
    }

    bars.forEach(function (el, i) {
      el.addEventListener('click', function () { go(i); });
    });
    var nextBtn = hero.querySelector('[data-hv="next"]');
    var prevBtn = hero.querySelector('[data-hv="prev"]');
    if (nextBtn) nextBtn.addEventListener('click', function () { go(cur + 1); });
    if (prevBtn) prevBtn.addEventListener('click', function () { go(cur - 1); });

    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });

    hero.addEventListener('mouseenter', function () { paused = true; if (timer) clearTimeout(timer); });
    hero.addEventListener('mouseleave', function () { paused = false; restart(); });

    var sx = 0, sy = 0, moved = false;
    hero.addEventListener('touchstart', function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false;
    }, { passive: true });
    hero.addEventListener('touchmove', function (e) {
      if (Math.abs(e.touches[0].clientX - sx) > 12) moved = true;
    }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (!moved) return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 46 || Math.abs(dx) < Math.abs(dy)) return;
      go(dx < 0 ? cur + 1 : cur - 1);
    }, { passive: true });

    paint();
    restart();
  }

  /* ---------------- 表单校验 ---------------- */
  function bindForm(formSel, msgSel) {
    var form = document.querySelector(formSel);
    if (!form) return;
    var msg = document.querySelector(msgSel);
    var tel = form.querySelector('input[type="tel"]');
    var name = form.querySelector('input[name="name"]');
    var need = form.querySelector('textarea');
    var done = false;

    function say(text, tone) {
      if (!msg) return;
      msg.textContent = text;
      msg.classList.remove('is-bad', 'is-ok');
      if (tone) msg.classList.add(tone);
    }

    function mark(el, bad) {
      var fld = el.closest('.fld');
      if (fld) fld.classList.toggle('is-bad', !!bad);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (done) return;
      var problems = [];
      if (name && !name.value.trim()) { problems.push('称呼'); mark(name, true); } else if (name) mark(name, false);
      if (tel) {
        var v = tel.value.replace(/\s|-/g, '');
        if (!/^(1[3-9]\d{9}|0\d{2,3}-?\d{7,8})$/.test(v)) { problems.push('手机号或固话'); mark(tel, true); } else mark(tel, false);
      }
      if (need && need.value.trim().length < 4) { problems.push('需求描述'); mark(need, true); } else if (need) mark(need, false);

      if (problems.length) {
        say('还差：' + problems.join('、') + '。补齐后再提交，或直接拨 400-999-0004。', 'is-bad');
        return;
      }
      done = true;
      say('已收到，坐席会在工作时间内回电核对号源，来电显示为成都本地号码。', 'is-ok');
      form.querySelectorAll('input, textarea, select').forEach(function (el) { el.disabled = true; });
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.textContent = '已提交'; btn.disabled = true; }
    });

    form.querySelectorAll('input, textarea').forEach(function (el) {
      el.addEventListener('input', function () { mark(el, false); say(''); });
    });
  }
  bindForm('#applyForm', '#applyMsg');
  bindForm('.pform', '.pform .fmsg');

  /* ---------------- 进场 ---------------- */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- 返回顶部 ---------------- */
  var top = document.querySelector('.gotop');
  if (top) {
    var onScroll = function () {
      top.classList.toggle('is-on', window.scrollY > 640);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();

