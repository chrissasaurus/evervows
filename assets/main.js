/* EverVows site script. Set your WhatsApp number (country code, no + or spaces). */
var EVERVOWS_WHATSAPP = '919207607454';

(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Loader: only on the home page, once per visit, skipped for reduced motion */
  var loader = document.getElementById('loader');
  if (loader && root.classList.contains('js-loading')) {
    var done = false;
    var finish = function () {
      if (done) return; done = true;
      loader.classList.add('leave');
      revealHero();
      setTimeout(function () { root.classList.remove('js-loading'); }, 1000);
    };
    loader.addEventListener('click', finish);
    /* leave once the 3D scene has drawn its first frame (at least 1.6 s, at most 3.5 s) */
    var minDone = false, sceneDone = false;
    setTimeout(function () { minDone = true; if (sceneDone) finish(); }, 1600);
    window.addEventListener('ev3d-ready', function () { sceneDone = true; if (minDone) finish(); });
    setTimeout(finish, 3500);
  }

  /* Scroll reveal (works in every modern browser, Safari included) */
  var items = [].slice.call(document.querySelectorAll('.rv'));
  function revealHero() { items.forEach(function (el) { if (el.closest('.hero')) el.classList.add('in'); }); }
  if (!root.classList.contains('js-loading')) revealHero();
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !e.target.closest('.hero')) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* 3D tilt on the sample phone */
  var tilt = document.querySelector('.tilt'), p3 = document.querySelector('.phone3d');
  if (tilt && p3 && !reduce) {
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      p3.style.transform = 'rotateX(' + (-y * 16).toFixed(2) + 'deg) rotateY(' + (x * 22).toFixed(2) + 'deg)';
    });
    tilt.addEventListener('mouseleave', function () { p3.style.transform = ''; });
  }

  /* Style switcher on the sample phone */
  var themes = {
    blush: { bg: '#FBF3EF', ink: '#422D3D', sub: '#6E5662', accent: '#B18A55', tile: '#FFFFFF', line: '#EBDDD6', label: 'Together with their families', names: 'Anna &amp; Mathew', venue: "St. Mary's Church, Kochi" },
    kasavu: { bg: '#FBF6EA', ink: '#5A3E1E', sub: '#7A5A30', accent: '#B8913E', tile: '#FFFFFF', line: '#E8D9B8', label: 'Shubha Vivaham', names: 'Meera &amp; Arjun', venue: 'Lakshmi Auditorium, Thrissur' },
    sage: { bg: '#EEF1EA', ink: '#33402E', sub: '#56634F', accent: '#8A9A7E', tile: '#FFFFFF', line: '#D5DACF', label: 'With the blessings of Allah', names: 'Ameera &amp; Rayan', venue: 'Al Noor Hall, Kozhikode' },
    midnight: { bg: '#121110', ink: '#EAD8AC', sub: '#B9AD95', accent: '#C9A962', tile: '#1C1A17', line: '#3A352D', label: 'The engagement of', names: 'Divya &amp; Rahul', venue: 'The Grand Hall, Kochi' },
    mono: { bg: '#FFFFFF', ink: '#111111', sub: '#555555', accent: '#111111', tile: '#F4F4F4', line: '#DDDDDD', label: 'Together with their families', names: 'Neha &amp; Thomas', venue: 'Garden Pavilion, Kochi' }
  };
  var phone = document.querySelector('.phone');
  function applyTheme(k) {
    var t = themes[k]; if (!phone || !t) return;
    phone.style.background = t.bg;
    phone.querySelectorAll('[data-c="ink"]').forEach(function (el) { el.style.color = t.ink; });
    phone.querySelectorAll('[data-c="sub"]').forEach(function (el) { el.style.color = t.sub; });
    phone.querySelectorAll('[data-c="acc"]').forEach(function (el) { el.setAttribute('stroke', t.accent); });
    phone.querySelectorAll('.cd div').forEach(function (el) { el.style.background = t.tile; el.style.borderColor = t.line; });
    var pills = phone.querySelectorAll('.pills span');
    if (pills[0]) { pills[0].style.background = t.ink; pills[0].style.color = t.bg; pills[0].style.borderColor = t.ink; }
    if (pills[1]) { pills[1].style.color = t.ink; pills[1].style.borderColor = t.ink; pills[1].style.background = 'transparent'; }
    phone.querySelector('.lab').textContent = t.label;
    phone.querySelector('.names').innerHTML = t.names;
    phone.querySelector('.venue').textContent = t.venue;
    document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.theme === k ? 'true' : 'false'); });
  }
  document.querySelectorAll('.chip').forEach(function (c) { c.addEventListener('click', function () { applyTheme(c.dataset.theme); }); });
  /* every tradition gets the same chance to be the first one a visitor sees */
  if (phone) { var keys = Object.keys(themes); applyTheme(keys[Math.floor(Math.random() * keys.length)]); }

  /* Live countdown */
  var cd = document.querySelector('.cd');
  if (cd) {
    var target = new Date('2027-02-14T16:00:00+05:30').getTime();
    var cells = cd.querySelectorAll('b');
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var tick = function () {
      var d = Math.max(0, target - Date.now());
      var D = Math.floor(d / 864e5); d -= D * 864e5;
      var H = Math.floor(d / 36e5); d -= H * 36e5;
      var M = Math.floor(d / 6e4); d -= M * 6e4;
      var S = Math.floor(d / 1e3);
      cells[0].textContent = D; cells[1].textContent = pad(H); cells[2].textContent = pad(M); cells[3].textContent = pad(S);
    };
    tick(); setInterval(tick, 1000);
  }

  /* Package picker feeds the quote form */
  var pkgOut = document.getElementById('pkg-name'), pkgIn = document.getElementById('f-package');
  document.querySelectorAll('.pkg').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.pkg').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (pkgOut) pkgOut.textContent = b.dataset.name;
      if (pkgIn) pkgIn.value = b.dataset.name;
    });
  });

  /* Quote form opens WhatsApp with the answers filled in */
  var form = document.querySelector('form.q');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form), lines = ['Hi EverVows, I would like a quote.'];
      f.forEach(function (v, k) { if (String(v).trim()) lines.push(k + ': ' + v); });
      var url = 'https://wa.me/' + EVERVOWS_WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      if (typeof gtag === 'function') gtag('event', 'generate_lead', { method: 'whatsapp_form' });
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url; /* some phones block new tabs: open WhatsApp in this tab instead */
    });
  }
})();
