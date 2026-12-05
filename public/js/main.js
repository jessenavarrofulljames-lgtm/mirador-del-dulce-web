/* El Mirador del Dulce · interacciones de la demo
   Sin dependencias. Cada módulo es independiente y se puede llevar
   tal cual a WordPress (wp_enqueue_script) o sustituir por bloques. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Cabecera: se vuelve sólida al hacer scroll --- */
  var header = document.querySelector('[data-header]');
  var scroller = document.querySelector('[data-scroller]'); /* solo en el prototipo con vista móvil */
  function scrollY() { return Math.max(window.scrollY, scroller ? scroller.scrollTop : 0); }
  function toTop() { window.scrollTo(0, 0); if (scroller) scroller.scrollTop = 0; }
  function onScroll() { if (header) header.classList.toggle('is-solid', scrollY() > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (scroller) scroller.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Menú móvil --- */
  var burger = document.querySelector('[data-burger]');
  var nav = document.querySelector('[data-nav]');
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú'); }
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* --- Pestañas de la carta --- */
  function initTabs(root) {
    root.querySelectorAll('.tabs').forEach(function (list) {
      var tabs = list.querySelectorAll('.tab');
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          tabs.forEach(function (t) {
            var on = t === tab;
            t.classList.toggle('is-active', on);
            t.setAttribute('aria-selected', String(on));
            var p = document.getElementById(t.getAttribute('aria-controls'));
            if (p) { p.hidden = !on; p.classList.toggle('is-active', on); }
          });
        });
      });
    });
  }
  initTabs(document);
  /* Abrir la pestaña de menús si se llega con #menus */
  function openMenusTab() {
    var b = document.getElementById('b-menus');
    if (b && /menus/.test(location.hash)) b.click();
  }

  /* --- Galería con visor --- */
  var lb = document.querySelector('.lightbox');
  if (lb) {
    var items = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
    var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), idx = 0, last = null;
    function show(i) {
      idx = (i + items.length) % items.length;
      var f = items[idx].getAttribute('data-full'); img.src = (window.__P && window.__P[f]) || f;
      img.alt = items[idx].querySelector('img').alt;
      cap.textContent = items[idx].getAttribute('data-caption') + ' · fotografía real pendiente';
    }
    function open(i) { last = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lightbox__close').focus(); }
    function close() { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
    items.forEach(function (it, i) { it.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.lightbox__close').addEventListener('click', close);
    lb.querySelector('.lightbox__prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lightbox__next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* --- Aparición suave de secciones --- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  }


  /* --- Demo visual del widget de reservas (no envía datos) ---
     En producción este bloque se sustituye por el formulario del plugin Five Star Restaurant Reservations. */
  document.querySelectorAll('[data-bookdemo]').forEach(function (w) {
    var st = { people: null, date: null, slot: null, step: 1 }, view = new Date();
    view.setDate(1);
    var MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    var DAYS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
    var steps = w.querySelectorAll('.bw__steps li'), back = w.querySelector('[data-back]');
    function fmt(d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' de ' + MONTHS[d.getMonth()]; }
    function summary() { return st.people + (st.people === 1 ? ' persona' : ' personas') + ' · ' + fmt(st.date) + ' · ' + st.slot + ' h'; }
    function go(n) {
      st.step = n;
      w.querySelectorAll('.bw__panel').forEach(function (p) { p.hidden = +p.getAttribute('data-step') !== n; });
      steps.forEach(function (li, i) { li.classList.toggle('is-on', i < Math.min(n, 4)); });
      back.hidden = n === 1 || n === 5;
      if (n === 2) cal();
      if (n === 3) w.querySelector('.bw__date-label').textContent = fmt(st.date);
      if (n === 4) w.querySelector('.bw__summary').textContent = summary();
    }
    function cal() {
      var today = new Date(); today.setHours(0,0,0,0);
      var limit = new Date(today); limit.setDate(limit.getDate() + 14); // máximo 14 días antes
      var minDay = new Date(today); minDay.setDate(minDay.getDate() + 1); // mínimo: la víspera
      w.querySelector('.bw__month').textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      var box = w.querySelector('.bw__cal'); box.innerHTML = '';
      var first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (var i = 0; i < first; i++) box.appendChild(document.createElement('span'));
      for (var d = 1; d <= days; d++) {
        var dt = new Date(view.getFullYear(), view.getMonth(), d), b = document.createElement('button');
        b.type = 'button'; b.textContent = d; b.className = 'bw__day';
        var closed = [1,2,3].indexOf(dt.getDay()) > -1;
        if (dt < minDay || dt > limit || closed) { b.disabled = true; if (closed && dt >= today) b.title = 'Cerrado'; }
        if (st.date && dt.getTime() === st.date.getTime()) b.classList.add('is-sel');
        (function (dt) { b.addEventListener('click', function () { st.date = dt; go(3); }); })(dt);
        box.appendChild(b);
      }
      var now = new Date(); now.setDate(1); now.setHours(0,0,0,0);
      w.querySelector('[data-cal="-1"]').disabled = view <= now;
    }
    w.querySelectorAll('[data-cal]').forEach(function (b) {
      b.addEventListener('click', function () { view.setMonth(view.getMonth() + +b.getAttribute('data-cal')); cal(); });
    });
    w.querySelectorAll('[data-people]').forEach(function (b) {
      b.addEventListener('click', function () { st.people = +b.getAttribute('data-people'); go(2); });
    });
    w.querySelectorAll('[data-slot]').forEach(function (b) {
      b.addEventListener('click', function () { st.slot = b.getAttribute('data-slot'); go(4); });
    });
    back.addEventListener('click', function () { go(st.step - 1); });
    var form = w.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var extras = [].slice.call(form.querySelectorAll('.bw__chips input:checked')).map(function (c) { return c.value; });
      var obs = form.obs.value.trim(); if (obs) extras.push(obs);
      w.querySelector('.bw__summary--final').innerHTML = '<strong>' + form.nombre.value.replace(/</g, '&lt;') + '</strong><br>' + summary() +
        (extras.length ? '<br><small>' + extras.join(' · ').replace(/</g, '&lt;') + '</small>' : '');
      go(5);
    });
    w.querySelector('[data-restart]').addEventListener('click', function () { form.reset(); st = { people: null, date: null, slot: null, step: 1 }; go(1); });
  });

  /* --- Barra del prototipo: vista Web / Móvil, ir a página, foto de portada, bloques de plantilla --- */
  var stage = document.getElementById('p-stage');
  if (stage) {
    var bw = document.getElementById('p-web'), bm = document.getElementById('p-mov');
    function setView(m) {
      stage.classList.toggle('movil', m);
      bw.setAttribute('aria-pressed', String(!m)); bm.setAttribute('aria-pressed', String(m));
      try { localStorage.setItem('miradorView', m ? 'm' : 'w'); } catch (e) {}
      closeMenu(); toTop(); onScroll();
    }
    bw.addEventListener('click', function () { setView(false); });
    bm.addEventListener('click', function () { setView(true); });
    try { if (localStorage.getItem('miradorView') === 'm') setView(true); } catch (e) {}
    document.getElementById('p-jump').addEventListener('change', function (e) { location.hash = '#/' + e.target.value; });
    document.getElementById('p-hero').addEventListener('change', function (e) {
      var im = document.querySelector('.hero__img'); if (im) { im.onerror = null; im.src = (window.__P && window.__P[e.target.value]) || e.target.value; }
    });
    var cms = document.getElementById('p-cms');
    cms.addEventListener('change', function () { document.getElementById('p-site').classList.toggle('show-cms', cms.checked); });
  }

  /* --- Mapa de Google: se carga al pulsar (sin cookies de Google hasta entonces) --- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-load-map]'); if (!b) return;
    var card = b.closest('.map-card'); var f = document.createElement('iframe');
    f.title = 'Mapa de El Mirador del Dulce en Pelegrina'; f.src = card.getAttribute('data-map');
    f.referrerPolicy = 'no-referrer-when-downgrade'; card.appendChild(f); card.classList.add('is-live');
  });

  /* --- Año del pie --- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* --- Versión de un solo archivo: navegación por #/pagina --- */
  var pages = document.querySelectorAll('.spa-page');
  if (pages.length) {
    var titles = {};
    pages.forEach(function (p) { titles[p.id.replace('page-', '')] = p.getAttribute('data-title'); });
    function route() {
      var m = location.hash.match(/^#\/([a-z-]+)(?:\/([a-z-]+))?/);
      var slug = m && titles[m[1]] ? m[1] : 'inicio';
      var anchor = m && m[2];
      pages.forEach(function (p) { p.hidden = p.id !== 'page-' + slug; });
      document.title = titles[slug];
      document.body.classList.toggle('page-solid', slug === 'estado');
      document.querySelectorAll('.nav a').forEach(function (a) {
        if (a.getAttribute('href') === '#/' + slug) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      closeMenu();
      var target = anchor && document.getElementById(anchor);
      if (anchor === 'menus') { var b = document.getElementById('b-menus'); if (b) b.click(); }
      if (target) { setTimeout(function () { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }, 30); }
      else toTop();
      var jump = document.getElementById('p-jump'); if (jump) jump.value = slug;
      onScroll();
    }
    window.addEventListener('hashchange', route);
    route();
  } else {
    openMenusTab();
  }
})();
