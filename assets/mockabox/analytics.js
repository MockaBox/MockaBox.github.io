/* MockaBox · analítica (GA4 + Clarity) — un solo archivo para las 4 páginas */
(function () {
  if (window.__mbAnalytics) return;
  window.__mbAnalytics = true;

  var GA4_ID = 'G-ZELW5DTYFG';
  var CLARITY_ID = 'yml4vx798d';
  var DOMINIOS = [/\.github\.io$/i, /^mockabox\./i]; // solo mide en la web publicada

  var host = location.hostname || '';
  var activo = DOMINIOS.some(function (r) { return r.test(host); }) || /[?&]mb_force=1/.test(location.search);
  var debug = /[?&]mb_debug=1/.test(location.search);

  var t = (document.title || '').toLowerCase();
  var PAGINA = /merch/.test(t) ? 'merch' : /pedido/.test(t) ? 'pedidos' : /men[uú]/.test(t) ? 'menu' : 'landing';

  // Fuente: se guarda en la sesión para que siga aunque cambie de página
  var qs = new URLSearchParams(location.search);
  var fuente = qs.get('utm_source') || qs.get('src');
  try {
    if (fuente) sessionStorage.setItem('mb_src', fuente);
    else fuente = sessionStorage.getItem('mb_src');
  } catch (e) {}
  if (!fuente) fuente = document.referrer && !/github\.io/i.test(document.referrer) ? 'referido' : 'directo';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  if (activo) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA4_ID, { pagina: PAGINA, fuente_mb: fuente });

    if (CLARITY_ID) {
      (function (c, l, a, r, i) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        var tg = l.createElement(r); tg.async = 1; tg.src = 'https://www.clarity.ms/tag/' + i;
        var y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(tg, y);
      })(window, document, 'clarity', 'script', CLARITY_ID);
      window.clarity('set', 'pagina', PAGINA);
      window.clarity('set', 'fuente', fuente);
    }
  }

  function track(nombre, params) {
    var p = Object.assign({ pagina: PAGINA, fuente_mb: fuente }, params || {});
    if (debug) console.log('[MockaBox analytics]', nombre, p);
    if (!activo) return;
    window.gtag('event', nombre, p);
    if (window.clarity) window.clarity('event', nombre);
  }
  window.mbTrack = track;

  function texto(el) {
    if (!el) return '';
    var d = el.closest && el.closest('[data-pedido]');
    if (d) return d.getAttribute('data-pedido');
    return (el.getAttribute && el.getAttribute('aria-label')) || (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  // Código de origen al final del mensaje de WhatsApp: el local sabe de dónde vino
  function conRef(url) {
    try {
      var u = new URL(url);
      var txt = u.searchParams.get('text') || '';
      if (/Ref: WEB-/.test(txt)) return url;
      u.searchParams.set('text', txt + (txt ? '\n\n' : '') + 'Ref: WEB-' + PAGINA.toUpperCase() + '-' + String(fuente).toUpperCase());
      return u.toString();
    } catch (e) { return url; }
  }

  function trackWa(url, origen) {
    var txt = '';
    try { txt = new URL(url).searchParams.get('text') || ''; } catch (e) {}
    track('whatsapp_click', { origen: origen });
    if (PAGINA === 'pedidos') {
      var m = txt.match(/total[^$\d]*\$?\s*([\d]+[.,]?\d*)/i);
      var val = m ? parseFloat(m[1].replace(',', '.')) : undefined;
      track('pedido_enviado', val ? { value: val, currency: 'USD' } : {});
    } else if (/puntaje|puntos|r[eé]cord/i.test(txt)) {
      track('puntaje_registrado', {});
    } else if (PAGINA === 'merch' || /merch/i.test(txt)) {
      track('merch_click', { item: origen });
    }
  }

  document.addEventListener('click', function (e) {
    var el = e.target;
    if (!el || !el.closest) return;
    var a = el.closest('a[href]');
    if (a) {
      var href = a.getAttribute('href') || '';
      if (/wa\.me|api\.whatsapp\.com/i.test(href)) {
        var nuevo = conRef(a.href);
        a.setAttribute('href', nuevo);
        trackWa(nuevo, texto(a));
        return;
      }
      var dest = /pedidos/i.test(href) ? 'pedidos' : /merch/i.test(href) ? 'merch' : /men[uú]/i.test(decodeURIComponent(href)) ? 'menu' : /#juego/.test(href) ? 'juego' : '';
      if (dest) track('nav_click', { destino: dest, origen: texto(a) });
    }
    var prod = el.closest('[data-pedido]');
    if (prod) track('producto_click', { item: prod.getAttribute('data-pedido') });
    var mas = el.closest('button[aria-label="Agregar uno"]');
    if (mas) track('add_to_cart', {});
  }, true);

  // Los botones que abren WhatsApp con window.open (merch)
  var abrir = window.open;
  window.open = function (url) {
    var args = Array.prototype.slice.call(arguments);
    if (typeof url === 'string' && /wa\.me|api\.whatsapp\.com/i.test(url)) {
      args[0] = conRef(url);
      trackWa(args[0], texto(document.activeElement));
    }
    return abrir.apply(window, args);
  };
})();
