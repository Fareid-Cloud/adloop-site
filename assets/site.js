// GA4 — AdLoop
(function () {
  var ID = 'G-BZDS89MXDM';
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    var ev = null;
    if (h.indexOf('wa.me') > -1) ev = 'whatsapp_click';
    else if (h.indexOf('mailto:') === 0) ev = 'email_click';
    else if (h.indexOf('tel:') === 0) ev = 'call_click';
    else if (h.indexOf('adloop-saas.vercel.app') > -1) ev = 'app_click';
    if (!ev || typeof gtag !== 'function') return;
    var txt = (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    gtag('event', ev, { link_url: a.href, link_text: txt, page_location: location.pathname });
  }, true);
})();

// AdLoop — site.js (no dependencies)
(function () {
  'use strict';

  var header = document.getElementById('header');
  function onScroll() {
    if (header) header.classList.toggle('is-solid', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Pricing currency
  var buttons = document.querySelectorAll('.cur button');
  var prices = document.querySelectorAll('.plan__price');
  var curStatus = document.querySelector('[data-cur-status]');
  function setCurrency(cur) {
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.cur === cur ? 'true' : 'false');
    });
    prices.forEach(function (p) {
      var v = p.dataset.price;
      if (cur === 'SAR' && p.dataset.sar) v = p.dataset.sar;
      if (cur === 'USD' && p.dataset.usd) v = p.dataset.usd;
      var n = Number(v);
      var text = n === 0 ? '0' : n.toLocaleString('en-US');
      var suffix = p.querySelector('[data-suffix-text]');
      if (p.firstChild && p.firstChild.nodeType === 3) {
        p.firstChild.nodeValue = text + ' ';
      } else {
        p.insertAdjacentText('afterbegin', text + ' ');
      }
      if (suffix) suffix.textContent = cur;
    });
    if (curStatus && curStatus.dataset.msg) {
      curStatus.textContent = curStatus.dataset.msg.replace('{cur}', cur);
    }
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      setCurrency(b.dataset.cur);
      // The choice he made last time stays made. The theme already does this;
      // a Gulf visitor should not have to re-pick riyals on every visit.
      try { localStorage.setItem('adloop-cur', b.dataset.cur); } catch (e) {}
      if (typeof recalc === 'function') recalc();
    });
  });
  // Restored on the next tick, so the arithmetic below has its inputs by then.
  setTimeout(function () {
    var savedCur = null;
    try { savedCur = localStorage.getItem('adloop-cur'); } catch (e) {}
    if (!savedCur) return;
    var known = false;
    buttons.forEach(function (b) { if (b.dataset.cur === savedCur) known = true; });
    if (!known) return;
    setCurrency(savedCur);
    if (typeof recalc === 'function') recalc();
  }, 0);


  // The arithmetic: what the platform reports against what happened
  var cSpend = document.getElementById('calcSpend');
  var cClaimed = document.getElementById('calcClaimed');
  var cVerified = document.getElementById('calcVerified');
  var cOutC = document.getElementById('calcOutClaimed');
  var cOutV = document.getElementById('calcOutVerified');
  var cOutG = document.getElementById('calcOutGap');
  var cCurLabel = document.querySelector('[data-calc-cur]');
  function activeCurrency() {
    var b = document.querySelector('.cur button[aria-pressed="true"]');
    return b ? b.dataset.cur : 'EGP';
  }
  function money(n, cur) {
    var d = n > 0 && n < 10 ? 2 : 0;
    return n.toLocaleString('en-US', { maximumFractionDigits: d }) + ' ' + cur;
  }
  function clean(v) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) return 0;
    return n;
  }
  var cGapLabel = document.getElementById('calcGapLabel');
  function recalc() {
    if (!cSpend || !cClaimed || !cVerified) return;
    var cur = activeCurrency();
    if (cCurLabel) cCurLabel.textContent = cur;
    var spend = clean(cSpend.value);
    var claimed = clean(cClaimed.value);
    var verified = clean(cVerified.value);
    var perClaimed = claimed > 0 ? spend / claimed : null;
    var perVerified = verified > 0 ? spend / verified : null;
    cOutC.textContent = perClaimed === null ? '—' : money(perClaimed, cur);
    cOutV.textContent = perVerified === null ? '—' : money(perVerified, cur);
    if (perClaimed && perVerified) {
      var pct = Math.round((perVerified / perClaimed - 1) * 100);
      cOutG.textContent = Math.abs(pct) + '%';
      if (cGapLabel) {
        cGapLabel.textContent = pct > 0 ? cGapLabel.dataset.higher
          : pct < 0 ? cGapLabel.dataset.lower
          : cGapLabel.dataset.same;
      }
    } else {
      cOutG.textContent = '—';
      if (cGapLabel && cGapLabel.dataset.none) cGapLabel.textContent = cGapLabel.dataset.none;
    }
  }
  [cSpend, cClaimed, cVerified].forEach(function (el) {
    if (el) el.addEventListener('input', recalc);
  });
  recalc();

  // Theme: dark is the original mode
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeBtn');
  try {
    var saved = localStorage.getItem('adloop-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('adloop-theme', next); } catch (e) {}
    });
  }

  // Mobile menu
  var sheet = document.getElementById('sheet');
  var openBtn = document.getElementById('menuOpen');
  var closeBtn = document.getElementById('menuClose');
  var lastFocus = null;
  function setPageInert(state) {
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el === sheet || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
      if (state) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    }
  }
  function menuFocusables() {
    return sheet ? sheet.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') : [];
  }
  function setSheet(state) {
    if (!sheet) return;
    if (state) lastFocus = document.activeElement;
    sheet.classList.toggle('open', state);
    sheet.setAttribute('aria-hidden', state ? 'false' : 'true');
    setPageInert(state);
    if (openBtn) openBtn.setAttribute('aria-expanded', state ? 'true' : 'false');
    document.body.style.overflow = state ? 'hidden' : '';
    if (state && closeBtn) closeBtn.focus();
    else if (!state && lastFocus && lastFocus.focus) { lastFocus.focus(); lastFocus = null; }
  }
  if (sheet) sheet.setAttribute('aria-hidden', 'true');
  if (openBtn) openBtn.addEventListener('click', function () { setSheet(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setSheet(false); });
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.tagName === 'A') setSheet(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setSheet(false); return; }
    if (e.key !== 'Tab' || !sheet || !sheet.classList.contains('open')) return;
    var f = menuFocusables();
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
