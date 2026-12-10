/* El Mirador del Dulce · interacciones de la web
   Sin dependencias externas. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/34662268494';
  var EMAIL = 'elmiradordeldulce@gmail.com';

  /* ---------- Consentimiento de cookies y medición ---------- */
  var CONSENT_KEY = 'mdd-consent'; // 'all' | 'none'
  function getConsent() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} applyConsent(); }
  window.dataLayer = window.dataLayer || [];
  function track(name, label) {
    var ev = { event: name, label: label || '', page: location.pathname };
    window.dataLayer.push(ev);
    if (typeof window.gtag === 'function') window.gtag('event', name, { event_label: label || '', page_path: location.pathname });
  }
  window.mddTrack = track;
  var gaLoaded = false;
  function loadGA() {
    var meta = document.querySelector('meta[name="ga4-id"]');
    var id = meta && meta.content.trim();
    if (!id || gaLoaded) return;
    gaLoaded = true;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', id, { anonymize_ip: true });
  }
  function loadMaps() {
    document.querySelectorAll('.map-card iframe[data-src]').forEach(function (f) {
      if (!f.src) { f.src = f.getAttribute('data-src'); }
      f.hidden = false; f.closest('.map-card').classList.add('is-live');
    });
  }
  var banner = document.querySelector('[data-cookie]');
  function applyConsent() {
    var c = getConsent();
    if (banner) banner.hidden = !!c;
    if (c === 'all') { loadMaps(); loadGA(); }
  }
  if (banner) {
    banner.querySelector('[data-cookie-accept]').addEventListener('click', function () { setConsent('all'); });
    banner.querySelector('[data-cookie-reject]').addEventListener('click', function () { setConsent('none'); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t && banner) { banner.hidden = false; banner.querySelector('[data-cookie-accept]').focus(); }
    var m = e.target.closest && e.target.closest('[data-load-map]');
    if (m) setConsent('all');
    var tr = e.target.closest && e.target.closest('[data-track]');
    if (tr) track(tr.getAttribute('data-track'), tr.getAttribute('data-track-label') || tr.textContent.trim().slice(0, 40));
  });
  applyConsent();
  if (/^\/carta/.test(location.pathname)) track('ver_carta', 'pagina');

  /* ---------- Aviso temporal (franja superior) ----------
     Para quitarlo: borrar el bloque <div class="announce"> o dejar que caduque (data-until).
     Para otro aviso: cambiar el texto, data-announce (identificador nuevo) y data-until. */
  var ann = document.querySelector('[data-announce]');
  if (ann) {
    var annId = 'mdd-aviso-' + ann.getAttribute('data-announce');
    var until = ann.getAttribute('data-until');
    var closed = false; try { closed = localStorage.getItem(annId) === '1'; } catch (e) {}
    if (!closed && (!until || new Date() < new Date(until + 'T00:00:00'))) {
      ann.hidden = false; doc.classList.add('has-announce');
    }
    ann.querySelector('[data-announce-close]').addEventListener('click', function () {
      ann.hidden = true; doc.classList.remove('has-announce');
      try { localStorage.setItem(annId, '1'); } catch (e) {}
    });
  }

  /* ---------- Cabecera sólida al hacer scroll ---------- */
  var header = document.querySelector('[data-header]');
  function onScroll() { if (header) header.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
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

  /* ---------- Pestañas de la carta ----------
     La barra queda fija bajo la cabecera. Al cambiar de categoría no se salta
     de posición: si la barra está fija, se vuelve al principio de la carta. */
  function headerH() { return header ? header.getBoundingClientRect().height : 0; }
  document.querySelectorAll('.tabs').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('.tab'));
    var anchor = list.previousElementSibling && list.previousElementSibling.classList.contains('tabs-anchor') ? list.previousElementSibling : list;
    function select(tab, opts) {
      opts = opts || {};
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) { p.hidden = !on; p.classList.toggle('is-active', on); }
      });
      // categoría visible dentro de la barra (sin mover la página en vertical)
      var left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
      try { list.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { list.scrollLeft = left; }
      var top = anchor.getBoundingClientRect().top + window.scrollY - headerH();
      if (opts.scroll || window.scrollY > top) window.scrollTo(0, Math.max(0, top));
      if (opts.focus) tab.focus();
      if (!opts.silent) track('ver_carta', tab.textContent.trim());
      if (history.replaceState && tab.id) history.replaceState(null, '', '#' + tab.id.replace('b-', ''));
    }
    tabs.forEach(function (tab, i) {
      tab.tabIndex = tab.classList.contains('is-active') ? 0 : -1;
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0];
        if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, { focus: true }); }
      });
    });
    function fromHash() {
      var h = location.hash.replace('#', '');
      if (!h) return;
      var b = document.getElementById('b-' + h);
      if (b && tabs.indexOf(b) > -1) select(b, { scroll: true, silent: true });
    }
    document.querySelectorAll('[data-open-tab]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var b = document.getElementById(a.getAttribute('data-open-tab'));
        if (b) { e.preventDefault(); select(b, { scroll: true }); }
      });
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  });

  /* ---------- Galería: filtros y visor ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  document.querySelectorAll('[data-filter]').forEach(function (btn, _, all) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      Array.prototype.forEach.call(document.querySelectorAll('[data-filter]'), function (b) {
        var on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on));
      });
      items.forEach(function (it) { it.hidden = f !== 'todas' && it.getAttribute('data-cat') !== f; });
    });
  });
  var lb = document.querySelector('.lightbox');
  if (lb && items.length) {
    var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), idx = 0, last = null, list = items;
    function show(i) {
      idx = (i + list.length) % list.length;
      img.src = list[idx].getAttribute('data-full');
      img.alt = list[idx].querySelector('img').alt;
      cap.textContent = list[idx].getAttribute('data-caption');
    }
    function open(it) {
      list = items.filter(function (x) { return !x.hidden; });
      last = document.activeElement; show(list.indexOf(it)); lb.hidden = false;
      document.body.style.overflow = 'hidden'; lb.querySelector('.lightbox__close').focus();
    }
    function close() { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
    items.forEach(function (it) { it.addEventListener('click', function () { open(it); }); });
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

  /* ---------- Aparición suave de secciones ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Solicitud de reserva ----------
     No guarda datos en ningún servidor: compone la solicitud y el cliente la envía
     por WhatsApp o email. La reserva solo queda confirmada cuando responde el restaurante.
     CONFIGURACIÓN: */
  var BOOK = {
    openWeekdays: [0, 4, 5, 6],              // domingo, jueves, viernes, sábado
    maxDaysAhead: 14,                        // como mucho 14 días antes
    minDaysAhead: 1,                         // como tarde la víspera
    extraOpen: ['2026-12-08', '2027-01-06'], // festivos entre semana en los que se abre (a confirmar con el propietario)
    closed: []                               // vacaciones y cierres, formato 'AAAA-MM-DD'
  };
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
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
      back.hidden = n === 1;
      if (n === 2) cal();
      if (n === 3) w.querySelector('.bw__date-label').textContent = fmt(st.date);
      if (n === 4) w.querySelector('.bw__summary').textContent = summary();
      var r = w.getBoundingClientRect();
      if (n > 1 && (r.top < headerH() || r.top > window.innerHeight * 0.5)) window.scrollTo(0, Math.max(0, r.top + window.scrollY - headerH() - 12));
    }
    function isOpen(dt) {
      var k = iso(dt);
      if (BOOK.closed.indexOf(k) > -1) return false;
      return BOOK.openWeekdays.indexOf(dt.getDay()) > -1 || BOOK.extraOpen.indexOf(k) > -1;
    }
    function cal() {
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var limit = new Date(today); limit.setDate(limit.getDate() + BOOK.maxDaysAhead);
      var minDay = new Date(today); minDay.setDate(minDay.getDate() + BOOK.minDaysAhead);
      w.querySelector('.bw__month').textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      var box = w.querySelector('.bw__cal'); box.innerHTML = '';
      var first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (var i = 0; i < first; i++) box.appendChild(document.createElement('span'));
      for (var d = 1; d <= days; d++) {
        var dt = new Date(view.getFullYear(), view.getMonth(), d), b = document.createElement('button');
        b.type = 'button'; b.textContent = d; b.className = 'bw__day';
        b.setAttribute('aria-label', fmt(dt));
        var open = isOpen(dt);
        if (dt < minDay || dt > limit || !open) { b.disabled = true; if (!open && dt >= today) b.title = 'Cerrado'; }
        if (st.date && dt.getTime() === st.date.getTime()) b.classList.add('is-sel');
        (function (dt) { b.addEventListener('click', function () { st.date = dt; go(3); }); })(dt);
        box.appendChild(b);
      }
      var now = new Date(); now.setDate(1); now.setHours(0, 0, 0, 0);
      w.querySelector('[data-cal="-1"]').disabled = view <= now;
      var lim = new Date(limit); lim.setDate(1);
      w.querySelector('[data-cal="1"]').disabled = view >= lim;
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
    var dog = form.querySelector('[data-dog]'), dogNote = form.querySelector('.bw__dog');
    if (dog && dogNote) dog.addEventListener('change', function () { dogNote.hidden = !dog.checked; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var extras = [].slice.call(form.querySelectorAll('.bw__chips input:checked')).map(function (c) { return c.value; });
      var obs = form.obs.value.trim();
      var lines = [
        'Hola, quiero solicitar una reserva en El Mirador del Dulce:',
        '- ' + summary(),
        '- Nombre: ' + form.nombre.value.trim(),
        '- Teléfono: ' + form.tel.value.trim(),
        '- Email: ' + form.email.value.trim()
      ];
      if (extras.length) lines.push('- Preferencias: ' + extras.join('; '));
      if (obs) lines.push('- Observaciones: ' + obs);
      lines.push('Quedo a la espera de vuestra confirmación. Gracias.');
      var text = lines.join('\n');
      w.querySelector('[data-send="wa"]').href = WA + '?text=' + encodeURIComponent(text);
      w.querySelector('[data-send="mail"]').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Solicitud de reserva · ' + summary()) + '&body=' + encodeURIComponent(text);
      var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
      w.querySelector('.bw__summary--final').innerHTML = '<strong>' + esc(form.nombre.value) + '</strong><br>' + esc(summary()) +
        (extras.length || obs ? '<br><small>' + esc(extras.concat(obs ? [obs] : []).join(' · ')) + '</small>' : '');
      track('reserva_revisada', st.people + ' pax');
      if (extras.some(function (x) { return /cordero/i.test(x); })) track('cordero', 'formulario');
      go(5);
    });
    w.querySelector('[data-restart]').addEventListener('click', function () { form.reset(); if (dogNote) dogNote.hidden = true; st = { people: null, date: null, slot: null, step: 1 }; go(1); });
  });

  /* ---------- Año del pie ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
