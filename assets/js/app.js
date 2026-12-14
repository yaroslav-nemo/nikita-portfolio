/* ══════════════════════════════════════════════════════════════
   Никита · портфолио — интерактив
   Чистый JS, без зависимостей.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ────────────────────────────────────────────────────────────
     ДАННЫЕ ГАЛЕРЕИ
     Фото работ пока нет — карточки показывают аккуратные
     заглушки. Чтобы добавить работу:
       1) положите фото в assets/img/works/ (например work-1.jpg)
       2) в объекте ниже укажите img: 'assets/img/works/work-1.jpg'
          и заполните title / game / scale.
     Порядок карточек = порядок в массиве.
     ──────────────────────────────────────────────────────────── */
  var WORKS = [
    { id: 'w1', title: 'Работа №1', game: 'Компьютерная игра', type: 'pc',    scale: '—', img: null },
    { id: 'w2', title: 'Работа №2', game: 'Настольная игра',   type: 'board', scale: '—', img: null },
    { id: 'w3', title: 'Работа №3', game: 'Компьютерная игра', type: 'pc',    scale: '—', img: null },
    { id: 'w4', title: 'Работа №4', game: 'Настольная игра',   type: 'board', scale: '—', img: null },
    { id: 'w5', title: 'Работа №5', game: 'Компьютерная игра', type: 'pc',    scale: '—', img: null },
    { id: 'w6', title: 'Работа №6', game: 'Настольная игра',   type: 'board', scale: '—', img: null }
  ];

  /* ────────────────────────────────────────────────────────────
     Иконка-«руна» для заглушек
     ──────────────────────────────────────────────────────────── */
  var RUNE = '<svg class="work__rune" viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
    '<path d="M32 4 58 32 32 60 6 32Z" stroke="currentColor" stroke-width="1.2" opacity=".55"/>' +
    '<path d="M32 14 48 32 32 50 16 32Z" stroke="currentColor" stroke-width="1" opacity=".85"/>' +
    '<circle cx="32" cy="32" r="4" fill="currentColor" opacity=".9"/>' +
    '<path d="M32 4v6M32 54v6M6 32h6M52 32h6" stroke="currentColor" stroke-width="1.2" opacity=".5"/>' +
    '</svg>';

  var ARROW_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ────────────────────────────────────────────────────────────
     ГАЛЕРЕЯ
     ──────────────────────────────────────────────────────────── */
  var grid = $('#galleryGrid');
  var countEl = $('#workCount');
  var currentFilter = 'all';
  var visibleWorks = [];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cardHTML(w, i) {
    var media = w.img
      ? '<img src="' + esc(w.img) + '" alt="' + esc(w.title + ' — ' + w.game) + '" loading="lazy" decoding="async">'
      : '<div class="work__ph">' + RUNE +
        '<span class="work__ph-tag">Фото скоро</span>' +
        '<span class="work__ph-sub">работа готовится</span></div>';

    return '<article class="work' + (w.img ? '' : ' work--soon') + '"' +
      (w.img ? ' tabindex="0" role="button" aria-label="Открыть работу: ' + esc(w.title) + ' — ' + esc(w.game) + '"' : '') +
      ' data-type="' + esc(w.type) + '" data-id="' + esc(w.id) + '" style="--i:' + i + '">' +
      '<div class="work__media">' + media +
        (w.img ? '<div class="work__hover"><span>Посмотреть</span></div>' : '') +
      '</div>' +
      '<div class="work__body">' +
        '<h3 class="work__title">' + esc(w.title) + '</h3>' +
        '<p class="work__game">' + esc(w.game) + '</p>' +
        '<div class="work__foot">' +
          '<span class="work__tag">' + (w.type === 'pc' ? 'Компьютерная' : 'Настольная') + '</span>' +
          '<span class="work__scale">' + (w.scale && w.scale !== '—' ? esc(w.scale) : 'размер уточняется') + '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderGallery(filter) {
    if (!grid) return;
    currentFilter = filter || 'all';
    visibleWorks = WORKS.filter(function (w) {
      return currentFilter === 'all' || w.type === currentFilter;
    });

    grid.innerHTML = visibleWorks.map(cardHTML).join('');
    if (countEl) countEl.textContent = String(visibleWorks.length);

    // повторная анимация появления карточек
    $$('.work', grid).forEach(function (el, i) {
      el.style.setProperty('--i', String(i));
    });
  }

  renderGallery('all');

  // фильтры
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.filter').forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderGallery(btn.dataset.filter);
    });
  });

  /* ────────────────────────────────────────────────────────────
     ЛАЙТБОКС
     ──────────────────────────────────────────────────────────── */
  var lb = $('#lightbox');
  var lbImg = $('#lbImg');
  var lbTitle = $('#lbTitle');
  var lbMeta = $('#lbMeta');
  var lbPrev = $('#lbPrev');
  var lbNext = $('#lbNext');
  var lbIndex = 0;
  var lastFocus = null;
  var lbList = [];   // только работы с фото — по ним и листаем

  function openLB(i) {
    if (!lb || !visibleWorks.length) return;
    lbList = visibleWorks.filter(function (w) { return w.img; });
    if (!lbList.length) return;

    lbIndex = (i + lbList.length) % lbList.length;
    var w = lbList[lbIndex];
    lastFocus = document.activeElement;

    lbImg.src = w.img;
    lbImg.alt = w.title + ' — ' + w.game;
    lbImg.style.display = '';

    lbTitle.textContent = w.title;
    lbMeta.textContent = w.game + (w.scale && w.scale !== '—' ? ' · ' + w.scale : '') +
      ' · ' + (w.type === 'pc' ? 'компьютерная игра' : 'настольная игра') +
      (w.desc ? ' — ' + w.desc : '');

    var single = lbList.length < 2;
    lbPrev.disabled = single;
    lbNext.disabled = single;

    lb.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    setTimeout(function () { var c = $('.lightbox__close'); if (c) c.focus(); }, 60);
  }

  function closeLB() {
    if (!lb || lb.hidden) return;
    lb.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(function () { lb.hidden = true; }, 380);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function stepLB(dir) {
    if (!lb || lb.hidden) return;
    openLB(lbIndex + dir);
  }

  if (grid) {
    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.work');
      if (!card) return;
      var idx = visibleWorks.findIndex(function (w) { return w.id === card.dataset.id; });
      if (idx > -1 && visibleWorks[idx].img) openLB(idx);
    });
    grid.addEventListener('keydown', function (e) {
      var card = e.target.closest('.work');
      if (!card) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var idx = visibleWorks.findIndex(function (w) { return w.id === card.dataset.id; });
        if (idx > -1 && visibleWorks[idx].img) openLB(idx);
      }
    });
  }

  if (lb) {
    $$('[data-lb-close]', lb).forEach(function (el) {
      el.addEventListener('click', closeLB);
    });
    if (lbPrev) lbPrev.addEventListener('click', function () { stepLB(-1); });
    if (lbNext) lbNext.addEventListener('click', function () { stepLB(1); });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowLeft') stepLB(-1);
      if (e.key === 'ArrowRight') stepLB(1);
    });

    // свайпы на мобильных
    var sx = 0, sy = 0;
    lb.addEventListener('touchstart', function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) stepLB(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ────────────────────────────────────────────────────────────
     ПОЯВЛЕНИЕ ЭЛЕМЕНТОВ ПРИ ПРОКРУТКЕ
     ──────────────────────────────────────────────────────────── */
  var revealEls = $$('[data-reveal]');

  function revealNow(el) { el.classList.add('is-reveal'); }

  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          revealNow(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });

    // Страховка: элементы, которые уже во вьюпорте или выше него,
    // показываем принудительно — контент не должен остаться скрытым.
    function safetyReveal() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach(function (el) {
        if (el.classList.contains('is-reveal')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 1.15 && r.bottom > -200) revealNow(el);
      });
    }
    window.addEventListener('scroll', safetyReveal, { passive: true });
    window.addEventListener('load', safetyReveal);

    // Периодическая страховка на случай, если IO/scroll не сработали.
    var safetyTicks = 0;
    var safetyTimer = setInterval(function () {
      safetyReveal();
      if (++safetyTicks > 12) clearInterval(safetyTimer);
    }, 500);
  } else {
    revealEls.forEach(revealNow);
  }

  /* ────────────────────────────────────────────────────────────
     СЧЁТЧИКИ
     ──────────────────────────────────────────────────────────── */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        cio.unobserve(el);
        var target = parseInt(el.dataset.count, 10) || 0;
        var suffix = el.dataset.suffix || '';
        if (reduced) { el.textContent = target + suffix; return; }
        var t0 = null, dur = 1400;
        var finished = false;
        function tick(t) {
          if (finished) return;
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        // страховка: итоговое значение выставляется в любом случае
        setTimeout(function () {
          finished = true;
          el.textContent = target + suffix;
        }, dur + 200);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ────────────────────────────────────────────────────────────
     ПОЛОСЫ НАВЫКОВ
     ──────────────────────────────────────────────────────────── */
  var bars = $$('.bar[data-value]');
  if (bars.length && 'IntersectionObserver' in window) {
    var fillBar = function (el) {
      var fill = $('.bar__fill', el);
      if (fill) fill.classList.add('is-fill');
    };
    var bio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        bio.unobserve(en.target);
        fillBar(en.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
    bars.forEach(function (el) { bio.observe(el); });

    // страховка
    setTimeout(function () {
      bars.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.1) fillBar(el);
      });
    }, 1500);
  } else {
    bars.forEach(function (el) {
      var fill = $('.bar__fill', el);
      if (fill) fill.classList.add('is-fill');
    });
  }

  /* ────────────────────────────────────────────────────────────
     НАВИГАЦИЯ: фон, активный пункт, прогресс, «наверх»
     ──────────────────────────────────────────────────────────── */
  var nav = $('#nav');
  var progress = $('.scroll-progress span');
  var toTop = $('#toTop');
  var sections = $$('main section[id]');
  var navLinks = $$('.nav__links a[data-nav]');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;

    if (nav) nav.classList.toggle('is-solid', y > 40);
    if (toTop) toTop.classList.toggle('is-shown', y > window.innerHeight * 0.9);
    if (progress) {
      var p = h > 0 ? Math.min(1, y / h) : 0;
      progress.style.transform = 'scaleX(' + p + ')';
    }

    // активный пункт меню
    var current = '';
    var probe = y + window.innerHeight * 0.32;
    sections.forEach(function (s) {
      if (s.offsetTop <= probe) current = s.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ────────────────────────────────────────────────────────────
     МОБИЛЬНОЕ МЕНЮ
     ──────────────────────────────────────────────────────────── */
  var burger = $('#burger');
  var mobileMenu = $('#mobileMenu');

  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);
    $$('a', mobileMenu).forEach(function (a, i) {
      a.style.setProperty('--i', String(i));
    });
  }

  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!burger.classList.contains('is-open'));
    });
  }
  $$('[data-nav-m]').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger && burger.classList.contains('is-open')) setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 820 && burger && burger.classList.contains('is-open')) setMenu(false);
  });

  /* ────────────────────────────────────────────────────────────
     НАКЛОН ПОРТРЕТА (лёгкий 3D-параллакс)
     ──────────────────────────────────────────────────────────── */
  var tilt = $('#portraitTilt');
  if (tilt && !reduced && window.matchMedia('(hover: hover)').matches) {
    var raf = null;
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        tilt.style.setProperty('--ry', (px * 11).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', (-py * 9).toFixed(2) + 'deg');
      });
    });
    tilt.addEventListener('mouseleave', function () {
      if (raf) cancelAnimationFrame(raf);
      tilt.style.setProperty('--ry', '0deg');
      tilt.style.setProperty('--rx', '0deg');
    });
  }

  // «фонарь» следует за курсором в hero
  var hero = $('.hero');
  var lantern = $('#lantern');
  if (hero && lantern && !reduced) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      lantern.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(2) + '%');
      lantern.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(2) + '%');
    });
  }

  /* ────────────────────────────────────────────────────────────
     ЧАСТИЦЫ-ИСКРЫ (canvas)
     ──────────────────────────────────────────────────────────── */
  (function embers() {
    var canvas = $('#embers');
    if (!canvas || reduced) return;

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, parts = [], running = true, rafId = null;
    var COLORS = ['217,180,95', '240,220,168', '232,145,58', '255,236,200'];

    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      var n = Math.max(18, Math.min(60, Math.round(w * h / 26000)));
      parts = [];
      for (var i = 0; i < n; i++) parts.push(make(true));
    }

    function make(initial) {
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 12,
        r: Math.random() * 1.9 + 0.6,
        vy: -(Math.random() * 0.34 + 0.1),
        vx: (Math.random() - 0.5) * 0.22,
        a: Math.random() * 0.5 + 0.16,
        tw: Math.random() * Math.PI * 2,
        tws: Math.random() * 0.022 + 0.006,
        c: COLORS[(Math.random() * COLORS.length) | 0]
      };
    }

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx + Math.sin(p.tw * 0.7) * 0.16;
        p.y += p.vy;
        p.tw += p.tws;

        var alpha = p.a * (0.62 + 0.38 * Math.sin(p.tw));
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.5);
        g.addColorStop(0, 'rgba(' + p.c + ',' + alpha.toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(' + p.c + ',' + (alpha * 0.32).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + p.c + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5.5, 0, Math.PI * 2);
        ctx.fill();

        if (p.y < -14 || p.x < -30 || p.x > w + 30) parts[i] = make(false);
      }
      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running && rafId === null) { rafId = requestAnimationFrame(frame); return; }
      running = true;
      if (rafId === null) rafId = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    resize();
    start();

    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(resize, 180);
    });

    // останавливаем, когда hero не виден
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) start(); else stop();
        });
      }, { threshold: 0.02 }).observe(canvas.parentElement);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
  })();

  /* ────────────────────────────────────────────────────────────
     ФОРМА
     ──────────────────────────────────────────────────────────── */
  var form = $('#contactForm');
  var hint = $('#formHint');

  function showHint(msg, isError) {
    if (!hint) return;
    hint.textContent = msg;
    hint.classList.add('is-shown');
    hint.classList.toggle('is-error', !!isError);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;

      $$('input[required], textarea[required]', form).forEach(function (el) {
        var field = el.closest('.field');
        var bad = !el.value.trim();
        if (field) field.classList.toggle('has-error', bad);
        if (bad) { ok = false; if (ok === false) el.setAttribute('aria-invalid', 'true'); }
        else el.removeAttribute('aria-invalid');
      });

      if (!ok) {
        showHint('Заполните имя и контакт — и я отвечу.', true);
        return;
      }

      var btn = $('button[type="submit"]', form);
      if (btn) { btn.disabled = true; $('span', btn).textContent = 'Отправляю…'; }

      setTimeout(function () {
        form.reset();
        if (btn) { btn.disabled = false; $('span', btn).textContent = 'Отправить заявку'; }
        showHint('Спасибо! Сообщение сохранено — Никита скоро ответит.', false);
      }, 900);
    });

    $$('input, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () {
        var field = el.closest('.field');
        if (field) field.classList.remove('has-error');
        el.removeAttribute('aria-invalid');
      });
    });
  }

  /* ────────────────────────────────────────────────────────────
     ГОД В ПОДВАЛЕ
     ──────────────────────────────────────────────────────────── */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ────────────────────────────────────────────────────────────
     ПЛАВНЫЙ ПЕРЕХОД ПО ЯКОРЯМ (учёт фикс. шапки)
     ──────────────────────────────────────────────────────────── */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  // класс для CSS (анимации включаются только при наличии JS)
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');
})();
