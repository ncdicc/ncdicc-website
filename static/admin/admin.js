/* NCDICC admin extras: repo override, live previews, shortcuts */
(function () {
  var repo = window.NCDICC_REPO;
  var cfg = {};
  if (repo && repo.indexOf('YOUR_') !== 0) cfg = { config: { backend: { name: 'github', repo: repo, branch: 'main' } } };
  CMS.init(cfg);

  try { CMS.registerPreviewStyle('/assets/site.css'); } catch (e) {}
  var h = CMS.h;

  var imgOf = function (props, f) { var v = props.getAsset ? props.getAsset(props.entry.getIn(['data', f])) : null; return v ? v.toString() : ''; };

  var Post = function (props) {
    var e = props.entry, d = function (k) { return e.getIn(['data', k]); };
    var img = imgOf(props, 'image');
    return h('article', { className: 'container', style: { maxWidth: '760px', padding: '1.5rem' } },
      img ? h('img', { src: img, style: { width: '100%', borderRadius: '14px' } }) : null,
      h('p', { className: 'kicker' }, d('category') || ''),
      h('h1', null, d('title') || '(শিরোনাম)'),
      h('p', { style: { opacity: .7 } }, (d('author') || '') ),
      h('div', { className: 'prose' }, props.widgetFor('body')));
  };
  var Act = function (props) {
    var e = props.entry, d = function (k) { return e.getIn(['data', k]); };
    var img = imgOf(props, 'cover') || imgOf(props, 'image');
    return h('article', { className: 'container', style: { maxWidth: '760px', padding: '1.5rem' } },
      img ? h('img', { src: img, style: { width: '100%', borderRadius: '14px' } }) : null,
      h('h1', null, d('title') || '(নাম)'),
      h('div', { className: 'prose' }, props.widgetFor('body')));
  };
  var Member = function (props) {
    var e = props.entry, d = function (k) { return e.getIn(['data', k]); };
    var img = imgOf(props, 'photo');
    return h('div', { style: { padding: '1.5rem', textAlign: 'center', maxWidth: '280px' } },
      img ? h('img', { src: img, style: { width: '160px', height: '160px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #e3a92e' } }) : null,
      h('h3', null, d('name') || ''), h('p', null, d('role') || ''), h('small', null, d('designation') || ''));
  };
  try {
    CMS.registerPreviewTemplate('posts', Post);
    CMS.registerPreviewTemplate('activities', Act);
    CMS.registerPreviewTemplate('panel', Member);
    CMS.registerPreviewTemplate('mentors', Member);
  } catch (e) { console.warn(e); }

  // Floating shortcuts: home hub + photo card maker
  function bar() {
    if (document.getElementById('ncd-fab')) return;
    var s = document.createElement('style');
    s.textContent = '#ncd-fab{position:fixed;right:14px;bottom:14px;z-index:9999;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}' +
      '#ncd-fab a{background:#0a1a44;color:#f3c25b;border:1px solid #e3a92e;padding:10px 14px;border-radius:999px;font:600 14px system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.25)}' +
      '#ncd-fab a:hover{background:#e3a92e;color:#0a1a44}';
    document.head.appendChild(s);
    var d = document.createElement('div'); d.id = 'ncd-fab';
    d.innerHTML = '<a href="/admin/hub.html" target="_blank">🏠 হাব</a><a href="/admin/card/" target="_blank">🎨 ফটোকার্ড</a><a href="/" target="_blank">🌐 সাইট দেখুন</a>';
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
