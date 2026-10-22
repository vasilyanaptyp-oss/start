/* vasylian.com/start: reveal, header, language menu, business.site checker (no network), order form -> WhatsApp / Viber / e-mail */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* reveal: sections are hidden only once this script runs, so a failed script load never hides content */
  var rv = $$('.rv');
  d.documentElement.classList.add('rv-on');
  ['.steps', '.ex-list', '.inc-grid', '.plans'].forEach(function (g) {
    $$(g + ' > .rv').forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + 'ms'; });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  var L = {};
  try { L = JSON.parse($('#i18n').textContent); } catch (e) { /* page still works without the strings */ }

  /* header turns solid after the first pixels of scroll */
  var hdr = $('#hdr');
  var onScroll = function () { hdr.classList.toggle('solid', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* language menu: closes on outside click and Escape, keeps the current section */
  var lang = $('.lang');
  d.addEventListener('click', function (e) { if (lang && lang.open && !lang.contains(e.target)) lang.open = false; });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lang && lang.open) { lang.open = false; $('summary', lang).focus(); }
  });
  $$('a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () {
      var h = location.hash;
      if (h && h.length > 1) a.setAttribute('href', a.getAttribute('href').split('#')[0] + h);
    });
  });

  /* every outgoing app link goes through here; tests set window.__noNav and read window.__lastLink */
  function go(url, newTab) {
    window.__lastLink = url;
    if (window.__noNav) return;
    if (newTab) {
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (e) { /* ignore */ } return; }
    }
    location.href = url;
  }

  var SVG = {
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  /* our own copy only: keep a quoted hyphenated label («Веб-сайт») on one line */
  function nw(html) { return html.replace(/([«„“][^»”<]*-[^»”<]*[»”])/g, '<span class="nw">$1</span>'); }

  /* business.site checker: plain text rules in the browser, nothing is fetched or sent */
  var ckForm = $('.ck-form'), ckIn = $('#ck-in'), ckOut = $('#ck-out');
  function hostOf(v) {
    var s = v.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').replace(/^www\./i, '');
    return s.split(/[\/?#\s]/)[0].toLowerCase();
  }
  function result(kind, icon, title, text, cta) {
    return '<div class="ck-res ' + kind + '"><span class="ck-i">' + SVG[icon] + '</span><b>' + esc(title) + '</b><p>' + text + '</p>' +
      (cta ? '<a class="btn btn-ink" href="#order" data-prefill>' + esc(cta) + SVG.arrow + '</a>' : '') + '</div>';
  }
  function check() {
    var v = ckIn.value.trim(), html;
    if (!v) {
      html = '<div class="ck-res hint"><p>' + esc(L.ck_empty) + '</p></div>';
    } else if (/business\.site/i.test(v)) {
      var h = hostOf(v) || 'business.site';
      html = result('dead', 'alert', L.ck_dead_t, nw(esc(L.ck_dead)).replace('{addr}', '<code>' + esc(h) + '</code>'), L.ck_dead_cta);
    } else if (/(google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|(^|\/\/)g\.page\b|g\.co\/kgs)/i.test(v)) {
      html = result('maps', 'info', L.ck_maps_t, nw(esc(L.ck_maps)), L.ck_other_cta);
    } else if (/^\S+\.[a-z]{2,}(\S*)$/i.test(v.replace(/^[a-z][a-z0-9+.-]*:\/\//i, ''))) {
      html = result('ok', 'check', L.ck_other_t, esc(L.ck_other), L.ck_other_cta);
    } else {
      html = '<div class="ck-res hint"><p>' + esc(L.ck_empty) + '</p></div>';
    }
    ckOut.innerHTML = html;
    var b = $('[data-prefill]', ckOut);
    if (b) b.addEventListener('click', function () { var f = $('#f-link'); if (f && !f.value.trim()) f.value = v; });
  }
  if (ckForm) ckForm.addEventListener('submit', function (e) { e.preventDefault(); check(); });

  /* order form */
  var form = $('#oform'), done = $('#done');
  if (!form) return;
  var FIELDS = ['business', 'city', 'trade', 'link', 'name', 'contact'];
  var REQ = ['business', 'city', 'trade', 'name', 'contact'];
  var subL = $('.sub-l', form);
  function val(n) { return form.elements[n].value.trim(); }
  function chan() { var c = $('input[name="channel"]:checked', form); return c ? c.value : 'wa'; }
  function okContact(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || s.replace(/\D/g, '').length >= 7; }
  function errOf(n) {
    var v = val(n);
    if (!v) return L.err_req;
    if (n === 'contact' && !okContact(v)) return L.err_contact;
    return '';
  }
  function setErr(n, m) {
    form.elements[n].setAttribute('aria-invalid', m ? 'true' : 'false');
    $('#e-' + n).textContent = m || '';
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'channel' && L.f_submit) subL.textContent = L.f_submit[chan()];
  });
  form.addEventListener('input', function (e) {
    var n = e.target.name;
    if (REQ.indexOf(n) > -1 && e.target.getAttribute('aria-invalid') === 'true') setErr(n, errOf(n));
    if (!$$('[aria-invalid="true"]', form).length) $('#e-form').textContent = '';
  });
  function message() {
    var f = L.msg_fields || {}, lines = [L.msg_hello, ''];
    FIELDS.forEach(function (n) { var v = val(n); if (v) lines.push(f[n] + ': ' + v); });
    lines.push('', L.msg_from);
    return lines.join('\n');
  }
  function linkFor(ch, msg) {
    if (ch === 'wa') return L.wa + '?text=' + encodeURIComponent(msg);
    if (ch === 'em') {
      return 'mailto:' + L.mail + '?subject=' + encodeURIComponent(L.mail_subject.replace('{b}', val('business'))) +
        '&body=' + encodeURIComponent(msg.replace(/\n/g, '\r\n'));
    }
    return L.viber;
  }
  function copy(text) {
    var fallback = function () {
      var ta = d.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
      d.body.appendChild(ta); ta.select();
      var ok = false; try { ok = d.execCommand('copy'); } catch (e) { ok = false; }
      d.body.removeChild(ta);
      return ok;
    };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
  }
  var lastUrl = '', lastCh = 'wa';
  function showDone(ch, msg, url) {
    lastUrl = url; lastCh = ch;
    $('#done-p').textContent = ch === 'wa' ? L.ok_wa : ch === 'em' ? L.ok_em : L.ok_vb;
    $('#done-msg').textContent = msg;
    var open = $('#done-open'), cp = $('#done-copy');
    open.setAttribute('href', url);
    open.textContent = ch === 'vb' ? L.ok_viber : L.ok_again;
    /* Viber: copying comes first; WhatsApp and e-mail: reopening the app comes first */
    open.className = 'btn ' + (ch === 'vb' ? 'btn-ghost' : 'btn-ink');
    cp.className = 'btn ' + (ch === 'vb' ? 'btn-ink' : 'btn-ghost');
    open.style.order = ch === 'vb' ? '' : '-1';
    done.setAttribute('data-ch', ch);
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    var r = done.getBoundingClientRect();
    if (r.top < 70 || r.top > window.innerHeight * 0.7) {
      window.scrollTo({ top: window.scrollY + r.top - 110, behavior: 'smooth' });
    }
  }
  $('#done-open').addEventListener('click', function (e) { e.preventDefault(); go(lastUrl, lastCh === 'wa'); });
  $('#done-copy').addEventListener('click', function () {
    var s = $('#done-copy span');
    copy($('#done-msg').textContent).then(function (ok) {
      s.textContent = ok ? L.ok_copied : L.ok_copy;
      setTimeout(function () { s.textContent = L.ok_copy; }, 2200);
    });
  });
  $('#done-edit').addEventListener('click', function () {
    done.hidden = true; form.hidden = false; form.elements.business.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    REQ.forEach(function (n) {
      var m = errOf(n); setErr(n, m);
      if (m && !first) first = form.elements[n];
    });
    $('#e-form').textContent = first ? L.err_form : '';
    if (first) { first.focus(); return; }
    var ch = chan(), msg = message(), url = linkFor(ch, msg);
    window.__lastMessage = msg;
    showDone(ch, msg, url);
    if (ch === 'vb') { window.__lastLink = url; copy(msg); } else { go(url, ch === 'wa'); }
  });
})();
