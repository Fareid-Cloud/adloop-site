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
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { setCurrency(b.dataset.cur); });
  });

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
  function setSheet(state) {
    if (!sheet) return;
    sheet.classList.toggle('open', state);
    if (openBtn) openBtn.setAttribute('aria-expanded', state ? 'true' : 'false');
    document.body.style.overflow = state ? 'hidden' : '';
    if (state && closeBtn) closeBtn.focus();
  }
  if (openBtn) openBtn.addEventListener('click', function () { setSheet(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setSheet(false); });
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.tagName === 'A') setSheet(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setSheet(false); });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
