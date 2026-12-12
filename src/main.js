/* NCDICC — small vanilla JS: nav, reveal, filters, paging, lightbox, tabs, prayer times */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var bn = function (s) { return String(s).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };

  /* top progress bar + back-to-top */
  var bar = $('#progress'), top = document.createElement('button');
  top.className = 'to-top'; top.type = 'button'; top.setAttribute('aria-label', 'উপরে যান'); top.textContent = '↑'; document.body.appendChild(top);
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  var tick = false;
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
      if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
      top.classList.toggle('show', y > 700); tick = false;
    });
  }, { passive: true });

  /* count-up for stats */
  var counts = $$('[data-count]');
  if (counts.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; co.unobserve(e.target);
        var el = e.target, n = +el.getAttribute('data-count'), t0 = null;
        if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        (function step(ts) { t0 = t0 || ts; var k = Math.min(1, (ts - t0) / 1200), v = Math.round(n * (1 - Math.pow(1 - k, 3))); el.textContent = bn(v); if (k < 1) requestAnimationFrame(step); })(performance.now());
      });
    }, { threshold: .6 });
    counts.forEach(function (c) { co.observe(c); });
  }

  /* mobile nav */
  var tg = $('.nav-toggle'), nav = $('#nav');
  if (tg && nav) {
    tg.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      tg.setAttribute('aria-expanded', o); tg.setAttribute('aria-label', o ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন');
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); tg.setAttribute('aria-expanded', false); } });
  }

  /* scroll reveal */
  var rv = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* filter + search + "show more" for card grids */
  function grid(id, searchId) {
    var g = document.getElementById(id); if (!g) return;
    var cards = $$('.card', g), per = parseInt(g.getAttribute('data-page'), 10) || 9, shown = per, cat = '', q = '';
    var btn = $('[data-more="' + id + '"]'), none = $('#no-result');
    function render() {
      var match = cards.filter(function (c) {
        var okc = !cat || c.getAttribute('data-cat') === cat;
        var okq = !q || (c.getAttribute('data-text') || c.textContent).toLowerCase().indexOf(q) > -1;
        return okc && okq;
      });
      cards.forEach(function (c) { c.setAttribute('data-hide', ''); });
      match.slice(0, shown).forEach(function (c) { c.removeAttribute('data-hide'); c.classList.add('in'); });
      if (btn) btn.hidden = match.length <= shown;
      if (none) none.hidden = match.length > 0;
    }
    $$('.filters .chip-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.filters .chip-btn').forEach(function (x) { x.classList.remove('active'); }); b.classList.add('active');
        cat = b.getAttribute('data-filter'); shown = per; render();
      });
    });
    var s = searchId && document.getElementById(searchId);
    if (s) s.addEventListener('input', function () { q = s.value.trim().toLowerCase(); shown = per; render(); });
    if (btn) btn.addEventListener('click', function () { shown += per; render(); });
    render();
  }
  grid('post-grid', 'post-search'); grid('act-grid');

  /* panel session tabs */
  var tabs = $$('.tab'), secs = $$('.panel-session');
  if (tabs.length) {
    var show = function (s) {
      tabs.forEach(function (t) { var on = t.getAttribute('data-session') === s; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
      secs.forEach(function (p) { p.classList.toggle('show', p.getAttribute('data-session') === s); });
      $$('.member', $('.panel-session.show')).forEach(function (m) { m.classList.add('in'); });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-session')); history.replaceState(null, '', '#' + t.getAttribute('data-session')); }); });
    var h = decodeURIComponent(location.hash.slice(1));
    show(tabs.some(function (t) { return t.getAttribute('data-session') === h; }) ? h : tabs[0].getAttribute('data-session'));
  }

  /* lightbox */
  var links = $$('a[data-lightbox]');
  if (links.length) {
    var lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button class="x" aria-label="বন্ধ করুন">×</button><button class="p" aria-label="আগের ছবি">‹</button><button class="n" aria-label="পরের ছবি">›</button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    var li = $('img', lb), cap = $('figcaption', lb), cur = 0, list = links;
    var open = function (i) {
      cur = (i + list.length) % list.length; var a = list[cur];
      li.src = a.getAttribute('href'); li.alt = a.getAttribute('data-caption') || '';
      var l = a.getAttribute('data-link');
      cap.innerHTML = ''; cap.appendChild(document.createTextNode(a.getAttribute('data-caption') || ''));
      if (l) { var x = document.createElement('a'); x.href = l; x.textContent = ' — কার্যক্রম দেখুন →'; cap.appendChild(x); }
      lb.classList.add('open'); document.body.style.overflow = 'hidden';
    };
    var close = function () { lb.classList.remove('open'); document.body.style.overflow = ''; };
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
    $('.x', lb).onclick = close; $('.p', lb).onclick = function () { open(cur - 1); }; $('.n', lb).onclick = function () { open(cur + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'ArrowRight') open(cur + 1); });
  }

  /* copy link */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var u = b.getAttribute('data-copy'), done = function () { var t = b.textContent; b.textContent = 'কপি হয়েছে ✓'; setTimeout(function () { b.textContent = t; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(done); else { var i = document.createElement('input'); i.value = u; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); done(); }
    });
  });

  /* contact: preselect subject from ?subject= */
  var sub = $('#subject'); if (sub) { var m = /[?&]subject=([a-z]+)/.exec(location.search); if (m) sub.value = m[1]; }

  /* prayer times (Dhaka) — aladhan.com, cached per day */
  var pl = $('#prayer-list');
  if (pl) {
    var names = [['Fajr', 'ফজর'], ['Dhuhr', 'যোহর'], ['Asr', 'আসর'], ['Maghrib', 'মাগরিব'], ['Isha', 'এশা']];
    var HM = ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];
    var fmt = function (t) { var p = t.split(' ')[0].split(':'), h = +p[0], m2 = p[1], s = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return bn(h + ':' + m2) + ' ' + (s === 'PM' ? 'PM' : 'AM'); };
    var paint = function (d) {
      var now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), nxt = -1;
      names.forEach(function (n, i) { var p = d.timings[n[0]].split(':'); if (nxt < 0 && (+p[0]) * 60 + (+p[1]) > mins) nxt = i; });
      pl.innerHTML = names.map(function (n, i) { return '<div' + (i === nxt ? ' class="next"' : '') + '><b>' + n[1] + '</b><span>' + fmt(d.timings[n[0]]) + '</span></div>'; }).join('');
      var hj = d.date && d.date.hijri; if (hj) $('#prayer-date').textContent = 'ঢাকা · ' + bn(hj.day) + ' ' + HM[(+hj.month.number) - 1] + ' ' + bn(hj.year) + ' হিজরি (আনুমানিক)';
    };
    var key = 'ncdicc_prayer_' + new Date().toISOString().slice(0, 10), c = null;
    try { c = JSON.parse(localStorage.getItem(key)); } catch (e) { }
    if (c) paint(c); else fetch('https://api.aladhan.com/v1/timingsByCity?city=Dhaka&country=Bangladesh&method=1&school=1')
      .then(function (r) { return r.json(); }).then(function (j) { try { localStorage.setItem(key, JSON.stringify(j.data)); } catch (e) { } paint(j.data); })
      .catch(function () { $('#prayer').style.display = 'none'; });
  }
})();
