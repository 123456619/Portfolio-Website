/* ═══════════════════ THEME TOGGLE ═══════════════════ */
(function () {
  var btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var r = document.documentElement;
    r.setAttribute('data-theme', r.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });
})();

/* ═══════════════════ MOBILE NAV (dock burger) ═══════════════════ */
(function () {
  var dock = document.getElementById('dock');
  var burger = document.getElementById('dockBurger');
  if (!dock || !burger) return;
  burger.addEventListener('click', function () {
    var open = dock.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
})();

/* ═══════════════════ LIVE EXPERIENCE TIMER ═══════════════════ */
(function () {
  var START = new Date(2021, 2, 1, 0, 0, 0); // 1 Mar 2021 (month 0-indexed) — EDIT to exact start date
  var el = document.getElementById('expTime');
  if (!el) return;
  function update() {
    var now = new Date();
    var y = now.getFullYear() - START.getFullYear();
    var mo = now.getMonth() - START.getMonth();
    var d = now.getDate() - START.getDate();
    var h = now.getHours() - START.getHours();
    var mi = now.getMinutes() - START.getMinutes();
    var s = now.getSeconds() - START.getSeconds();
    if (s < 0) { s += 60; mi--; }
    if (mi < 0) { mi += 60; h--; }
    if (h < 0) { h += 24; d--; }
    if (d < 0) { d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); mo--; }
    if (mo < 0) { mo += 12; y--; }
    el.textContent = y + 'y ' + mo + 'm ' + d + 'd ' + h + 'h ' + mi + 'm ' + s + 's';
  }
  update();
  setInterval(update, 1000);
})();

/* ═══════════════════ TYPEWRITER ROLES ═══════════════════ */
(function () {
  var el = document.getElementById('twRole');
  if (!el) return;
  var roles = ['Product Designer', 'UI/UX Designer'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { el.textContent = roles[0]; return; }

  var i = 0, ch = 0, deleting = false;
  function tick() {
    var word = roles[i];
    ch += deleting ? -1 : 1;
    el.textContent = word.slice(0, ch);
    var delay = deleting ? 55 : 110;
    if (!deleting && ch === word.length) {        // finished typing → hold, then delete
      deleting = true; delay = 1400;
    } else if (deleting && ch === 0) {            // finished deleting → next role
      deleting = false; i = (i + 1) % roles.length; delay = 350;
    }
    setTimeout(tick, delay);
  }
  tick();
})();

/* ═══════════════════ REVEAL ON SCROLL ═══════════════════ */
(function () {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  els.forEach(function (e) { io.observe(e); });
})();

/* ═══════════════════ ABOUT — type animation on scroll ═══════════════════ */
(function () {
  var about = document.getElementById('about');
  if (!about) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var texts = about.querySelectorAll('.type-text');

  // wrap each word in a span (keep whitespace)
  texts.forEach(function (p) {
    var tokens = p.textContent.split(/(\s+)/);
    p.textContent = '';
    tokens.forEach(function (tok) {
      if (tok === '') return;
      if (/^\s+$/.test(tok)) { p.appendChild(document.createTextNode(tok)); }
      else { var s = document.createElement('span'); s.className = 'w'; s.textContent = tok; p.appendChild(s); }
    });
  });

  var title = document.getElementById('aboutTitle');
  var full = title ? title.textContent : '';
  if (reduce) { texts.forEach(function (t) { t.classList.add('typed'); }); return; }
  if (title) title.textContent = '';

  var done = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting || done) return;
      done = true; io.disconnect();
      if (title) {
        title.classList.add('typing');
        var i = 0;
        (function type() {
          title.textContent = full.slice(0, i);
          if (i++ <= full.length) setTimeout(type, 70);
          else setTimeout(function () { title.classList.remove('typing'); }, 500);
        })();
      }
      setTimeout(function () {
        texts.forEach(function (p) {
          p.querySelectorAll('.w').forEach(function (w, idx) { w.style.transitionDelay = (idx * 22) + 'ms'; });
          p.classList.add('typed');
        });
      }, 450);
    });
  }, { threshold: 0.3 });
  io.observe(about);
})();
