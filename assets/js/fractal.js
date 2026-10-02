/* ============================================================================
   FRACTAL — motor de scroll narrativo
   Un solo rAF. El scroll sigue siendo nativo (no se secuestra la inercia);
   lo que se suaviza es la RESPUESTA de los elementos, con un lerp por frame.
   El CSS consume dos custom properties:
     --p   progreso del elemento cruzando el viewport   (0 → 1)
     --sp  progreso dentro de una escena sticky         (0 → 1)
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.FRACTAL_CONFIG || {};
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------------------------------------------------------------- config */
  function applyConfig() {
    var mailto = 'mailto:' + (CFG.email || '');
    // El enlace de WhatsApp abre con el mensaje ya escrito: menos fricción para quien escribe.
    var wa = CFG.whatsapp
      ? 'https://wa.me/' + CFG.whatsapp +
        (CFG.whatsappMensaje ? '?text=' + encodeURIComponent(CFG.whatsappMensaje) : '')
      : (CFG.instagram || '#');

    $$('[data-cfg]').forEach(function (el) {
      var k = el.getAttribute('data-cfg');
      if (k === 'email' && CFG.email) el.textContent = CFG.email;
      if (k === 'whatsapp' && CFG.whatsappTexto) el.textContent = CFG.whatsappTexto;
      if (k === 'instagram' && CFG.instagramUsuario) el.textContent = CFG.instagramUsuario;
      if (k === 'origen' && CFG.origen) el.textContent = CFG.origen;
      if (k === 'cert-origen' && CFG.origen) {
        el.textContent = 'Origen';
        el.appendChild(document.createElement('br'));
        el.appendChild(document.createTextNode(CFG.origen.split(',')[0].trim()));
      }
    });

    $$('[data-cfg-href]').forEach(function (el) {
      var k = el.getAttribute('data-cfg-href');
      if (k === 'mailto') el.href = mailto;
      if (k === 'instagram') el.href = CFG.instagram || '#';
      if (k === 'whatsapp') el.href = wa;
    });

    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  /* -------------------------------------------------------- scroll engine */
  var vh = innerHeight;
  var targets = [];          // { el, mode, top, h, raw, val, steps, shots, stepEls }
  var pageEl = $('#progress i');
  var ticking = false;

  function measure(t) {
    var r = t.el.getBoundingClientRect();
    t.top = r.top + scrollY;
    t.h   = r.height;
  }

  function collect() {
    targets = $$('[data-sp]').map(function (el) {
      var t = {
        el: el,
        mode: el.getAttribute('data-sp'),
        raw: 0, val: 0,
        steps: parseInt(el.getAttribute('data-steps') || '0', 10),
        shots: $$('[data-shot]', el),
        stepEls: $$('[data-step]', el),
        lastStep: -1
      };
      measure(t);
      return t;
    });
  }

  function computeRaw(t) {
    var y = scrollY;
    if (t.mode === 'sticky') {
      // progreso dentro del recorrido sticky: 0 al pegarse, 1 al despegarse
      var travel = Math.max(t.h - vh, 1);
      return clamp((y - t.top) / travel, 0, 1);
    }
    if (t.mode === 'hero') {
      return clamp(y / Math.max(vh * 0.9, 1), 0, 1);
    }
    // 'cover': 0 cuando el elemento asoma por abajo, 1 cuando termina de salir por arriba
    var span = t.h + vh;
    return clamp((y + vh - t.top) / span, 0, 1);
  }

  function frame() {
    ticking = false;
    var doc = document.documentElement;
    var pageP = clamp(scrollY / Math.max(doc.scrollHeight - vh, 1), 0, 1);
    if (pageEl) pageEl.parentNode.style.setProperty('--page', pageP.toFixed(4));

    var moving = false;

    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      t.raw = computeRaw(t);

      // Lerp: el elemento "persigue" al scroll. Esto es lo que da la sensación
      // de fluidez sin quitarle al usuario el scroll nativo del sistema.
      var k = reduce ? 1 : 0.16;
      t.val += (t.raw - t.val) * k;
      if (Math.abs(t.raw - t.val) > 0.0004) moving = true; else t.val = t.raw;

      var v = t.val.toFixed(4);
      t.el.style.setProperty(t.mode === 'sticky' ? '--sp' : '--p', v);
      if (t.mode === 'sticky') t.el.style.setProperty('--p', v);

      // Escenas por pasos (Origen)
      if (t.steps > 1) {
        var idx = clamp(Math.floor(t.raw * t.steps * 0.999), 0, t.steps - 1);
        if (idx !== t.lastStep) {
          t.lastStep = idx;
          t.shots.forEach(function (s, j) { s.classList.toggle('is-on', j === idx); });
          t.stepEls.forEach(function (s, j) { s.classList.toggle('is-on', j === idx); });
        }
      }
    }

    if (moving) request();
  }

  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  /* ------------------------------------------------------------- reveals */
  function reveals() {
    var items = $$('[data-reveal], .line-mask');
    var show = function (el) { el.classList.add('is-in'); };

    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(show);
      return;
    }

    // threshold 0: un bloque más alto que la ventana (el video del origen mide 720px)
    // nunca llega a un ratio alto, así que un umbral mayor podría no dispararse nunca.
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });

    // Redes de seguridad: nada debe quedarse invisible porque el observador
    // no corriera (pestaña en segundo plano, scroll restaurado, un fallo de timing).
    // Revela solo lo que ya está (o quedó) en pantalla, para no quemar de golpe
    // las animaciones de las secciones que el usuario todavía no ha alcanzado.
    var sweep = function () {
      items.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) { show(el); io.unobserve(el); }
      });
    };
    addEventListener('load', sweep);
    addEventListener('visibilitychange', function () { if (!document.hidden) sweep(); });
    setTimeout(sweep, 900);
    setTimeout(sweep, 2500);

    // Y mientras quede algo sin revelar, un repaso barato al desplazarse:
    // cubre el caso de un scroll tardío con el observador ya inactivo.
    var last = 0;
    var onScroll = function () {
      var now = Date.now();
      if (now - last < 350) return;
      last = now;
      sweep();
      if (items.every(function (el) { return el.classList.contains('is-in'); })) {
        removeEventListener('scroll', onScroll);
      }
    };
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* --------------------------------------------- trazado de los hexágonos */
  function hexDraw() {
    // Hexágono del hero: se traza al cargar
    $$('[data-hexdraw] path').forEach(function (p) {
      var len = p.getTotalLength();
      p.parentNode.style.setProperty('--len', len);
      p.parentNode.style.setProperty('--draw', 0);
      requestAnimationFrame(function () {
        p.parentNode.style.transition = 'none';
        p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.16,1,.3,1) .35s';
        p.parentNode.style.setProperty('--draw', 1);
      });
    });

    // Celdas del panal: se dibujan al entrar
    var cells = $$('[data-cell]');
    if (!cells.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      cells.forEach(function (c, i) { c.style.setProperty('--draw', 1); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = cells.indexOf(e.target);
        setTimeout(function () { e.target.style.setProperty('--draw', 1); }, i * 160);
        io.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    cells.forEach(function (c) { c.style.setProperty('--draw', 0); io.observe(c); });
  }

  /* -------------------------------------------------------------- nav ---- */
  function nav() {
    var el = $('#nav'), burger = $('#burger'), menu = $('#menu');
    var last = 0, heroH = (($('.hero') || {}).offsetHeight) || vh;

    function onScroll() {
      var y = scrollY;
      el.classList.toggle('is-solid', y > heroH * 0.82);
      el.classList.toggle('is-hidden', y > last && y > heroH + 200 && !menu.classList.contains('is-open'));
      last = y;
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function toggleMenu(open) {
      menu.classList.toggle('is-open', open);
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { toggleMenu(!menu.classList.contains('is-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleMenu(false); });
  }

  /* -------------------------------------------------------------- faq ---- */
  function faq() {
    $$('.qa').forEach(function (qa) {
      var btn = $('.qa__q', qa), panel = $('.qa__a', qa), inner = panel.firstElementChild;
      btn.addEventListener('click', function () {
        var open = qa.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        panel.style.height = open ? inner.offsetHeight + 'px' : '0px';
      });
      addEventListener('resize', function () {
        if (qa.classList.contains('is-open')) panel.style.height = inner.offsetHeight + 'px';
      });
    });
  }

  /* ------------------------------------------------- avance del producto -- */
  // Enciende las marcas laterales según qué ficha del producto está centrada.
  function pasosProducto() {
    var marcas = $$('.product__pasos li');
    var fichas = $$('.product__specs .spec');
    if (!marcas.length || !fichas.length) return;

    var pintar = function () {
      var medio = vh * 0.45, activa = 0;
      fichas.forEach(function (f, i) {
        var r = f.getBoundingClientRect();
        if (r.top <= medio) activa = i;
      });
      marcas.forEach(function (m, i) { m.classList.toggle('is-on', i <= activa); });
    };
    addEventListener('scroll', pintar, { passive: true });
    addEventListener('resize', pintar, { passive: true });
    pintar();
  }

  /* ------------------------------------------------------------ marquee -- */
  function marquee() {
    var track = $('#marquee');
    if (!track) return;
    track.innerHTML += track.innerHTML;   // duplicado para loop continuo
  }

  /* ------------------------------------------------------------- forms --- */
  function forms() {
    function send(form, statusEl, subject, okMsg) {
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });

      var mode = CFG.formMode || 'mailto';

      if (mode === 'endpoint' && CFG.formEndpoint) {
        statusEl.textContent = 'Enviando…';
        fetch(CFG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        }).then(function (r) {
          statusEl.textContent = r.ok ? okMsg : 'No se pudo enviar. Escríbenos a ' + CFG.email;
          if (r.ok) form.reset();
        }).catch(function () {
          statusEl.textContent = 'No se pudo enviar. Escríbenos a ' + CFG.email;
        });
        return;
      }

      // mailto: abre el cliente de correo con todo prellenado
      var body = Object.keys(data).map(function (k) {
        return k.charAt(0).toUpperCase() + k.slice(1) + ': ' + data[k];
      }).join('\n');
      location.href = 'mailto:' + CFG.email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      statusEl.textContent = 'Abrimos tu correo con los datos listos. Solo dale enviar.';
    }

    var trade = $('#tradeForm');
    if (trade) trade.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!trade.checkValidity()) { trade.reportValidity(); return; }
      send(trade, $('#tradeStatus'), 'Solicitud de mayoreo · Fractal', 'Recibido. Te contestamos en menos de 48 h.');
    });

    var news = $('#newsForm');
    if (news) news.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!news.checkValidity()) { news.reportValidity(); return; }
      send(news, $('#newsStatus'), 'Lista de espera · Fractal', 'Listo, te avisamos en la próxima cosecha.');
    });
  }

  /* ------------------------------------------------------------- video --- */
  function videos() {
    var pending = [];

    // Si el navegador bloquea el autoplay (iOS en ahorro de batería, o dentro de un
    // iframe sin permiso), se reintenta en la primera interacción del usuario.
    function retryOnGesture() {
      var again = function () {
        pending.forEach(function (fn) { fn(); });
        pending.length = 0;
        ['touchstart', 'pointerdown', 'keydown'].forEach(function (e) {
          removeEventListener(e, again);
        });
      };
      ['touchstart', 'pointerdown', 'keydown'].forEach(function (e) {
        addEventListener(e, again, { once: true, passive: true });
      });
    }
    retryOnGesture();

    $$('video').forEach(function (v) {
      v.muted = true;                                  // Safari: requisito de autoplay
      // Los videos marcados data-defer no se descargan hasta acercarse a pantalla:
      // el del origen pesa 8 MB y está muy por debajo del primer scroll.
      var defer = v.hasAttribute('data-defer');

      var play = function () {
        var p = v.play();
        if (p && p.catch) p.catch(function () { if (pending.indexOf(play) < 0) pending.push(play); });
      };

      if (!defer) {
        if (v.readyState >= 2) play(); else v.addEventListener('loadeddata', play, { once: true });
      }

      if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }

      // Pausa los videos fuera de pantalla: menos batería, scroll más fluido.
      if (!('IntersectionObserver' in window)) { if (defer) play(); return; }
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) { v.pause(); return; }
          if (defer && v.preload === 'none') v.preload = 'auto';
          play();
        });
      }, { threshold: 0.05, rootMargin: defer ? '600px 0px' : '0px' }).observe(v);
    });
  }

  /* --------------------------------------------------------------- init -- */
  function init() {
    applyConfig();
    marquee();
    pasosProducto();
    nav();
    faq();
    forms();
    videos();
    reveals();
    hexDraw();
    collect();
    frame();

    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', function () {
      vh = innerHeight;
      targets.forEach(measure);
      request();
    }, { passive: true });

    // Recalcula cuando terminan de cargar imágenes/fuentes (cambian alturas)
    addEventListener('load', function () { targets.forEach(measure); request(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { targets.forEach(measure); request(); });
    }

    var intro = $('#intro');
    if (intro) setTimeout(function () { intro.classList.add('is-done'); }, reduce ? 0 : 1250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
