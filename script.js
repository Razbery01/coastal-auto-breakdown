/* ============================================================
   COASTAL AUTO & BREAKDOWN SERVICES — interactions
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Footer year ---------- */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Header shrink + scroll progress ---------- */
  var header = document.getElementById('header');
  var progress = document.getElementById('scrollProgress');
  var heroBg = document.getElementById('heroBg');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;

    if (header) header.classList.toggle('scrolled', y > 12);

    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }

    /* subtle hero parallax */
    if (heroBg && y < window.innerHeight) {
      heroBg.style.transform = 'translateY(' + (y * 0.18) + 'px)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') &&
          !nav.contains(e.target) && !burger.contains(e.target)) {
        closeNav();
      }
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll('.count');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    var plain = el.getAttribute('data-plain') === '1'; /* no thousands grouping */
    var dur = 1700;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(eased * target);
      el.textContent = plain ? val : val.toLocaleString('en-ZA');
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = plain ? target : target.toLocaleString('en-ZA');
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(function (c) {
      c.textContent = c.getAttribute('data-target');
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  var sections = ['home', 'services', 'why', 'fleet', 'process', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = document.querySelectorAll('.nav__link');

  if ('IntersectionObserver' in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (l) {
            l.classList.toggle('active',
              l.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { threshold: 0.5 });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ---------- Fleet lightbox ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.fleet__item'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var current = 0;

  function showImg(i) {
    current = (i + items.length) % items.length;
    var src = items[current].getAttribute('data-img');
    var alt = items[current].querySelector('img').getAttribute('alt');
    lbImg.setAttribute('src', src);
    lbImg.setAttribute('alt', alt);
  }
  function openLb(i) {
    if (!lb) return;
    showImg(i);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  items.forEach(function (it, i) {
    it.addEventListener('click', function () { openLb(i); });
  });
  if (lb) {
    lbClose.addEventListener('click', closeLb);
    lbPrev.addEventListener('click', function () { showImg(current - 1); });
    lbNext.addEventListener('click', function () { showImg(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    window.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showImg(current - 1);
      if (e.key === 'ArrowRight') showImg(current + 1);
    });
  }

  /* ---------- Netlify form: AJAX submit ---------- */
  var form = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var data = new FormData(form);
      var body = new URLSearchParams(data).toString();

      if (btn) { btn.disabled = true; btn.style.opacity = '.7'; }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body
      })
      .then(function () {
        if (success) success.hidden = false;
        form.reset();
        if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
      })
      .catch(function () {
        /* fallback: still confirm to the user */
        if (success) {
          success.hidden = false;
          success.textContent = 'Thanks! If it didn’t send, please call 083 789 2460.';
        }
        if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
      });
    });
  }
})();
