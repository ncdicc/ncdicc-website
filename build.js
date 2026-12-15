// NCDICC static site generator — no framework, just Node.
// Reads /content (edited through /admin) and /src, writes the finished site to /dist.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import matter from 'gray-matter';
import { marked } from 'marked';
import sharp from 'sharp';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const STATIC = path.join(ROOT, 'static');
const CONTENT = path.join(ROOT, 'content');
const SRC = path.join(ROOT, 'src');

/* ───────────────────────── helpers ───────────────────────── */
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s = '') => String(s).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const addr = (s = '') => esc(s).replace(/\r?\n/g, '<br>');
const bnNum =(n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const toDate = (d) => { const x = d instanceof Date ? d : new Date(d); return isNaN(x) ? new Date(0) : x; };
const fmtDate = (d) => new Intl.DateTimeFormat('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(toDate(d));
const iso = (d) => toDate(d).toISOString();
const arr = (v) => (Array.isArray(v) ? v.flat(Infinity).filter(Boolean) : v ? [v] : []);
const strip = (md = '') => md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[#>*_`~\-]+/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
const readMin = (md) => Math.max(1, Math.round(strip(md).split(/\s+/).length / 150));
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const hash = (s, n = 8) => crypto.createHash('md5').update(s).digest('hex').slice(0, n);
const slugOf = (item) => {
  const s = (item.slug || '').toString().trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  return s || item.id;
};
const write = (rel, data) => { const f = path.join(DIST, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };

/* ───────────────────────── settings ───────────────────────── */
const defaults = {
  club_bn: 'ইসলামিক কালচারাল ক্লাব',
  college_bn: 'নৌবাহিনী কলেজ, ঢাকা',
  club_en: 'Noubahini College Dhaka Islamic Cultural Club',
  short: 'NCDICC',
  hero_text: 'জ্ঞানচর্চা, নৈতিকতা ও সংস্কৃতির সমন্বয়ে আলোকিত ও দায়িত্বশীল শিক্ষার্থী গড়ার একটি প্ল্যাটফর্ম।',
  about_short: 'নৌবাহিনী কলেজ ঢাকা ইসলামিক কালচারাল ক্লাব (NCDICC) কলেজের শিক্ষার্থীদের একটি জ্ঞানচর্চা ও সাংস্কৃতিক সংগঠন। কুরআন-সুন্নাহর আলোকে নৈতিক মূল্যবোধ, সৃজনশীলতা ও সেবার মানসিকতা গড়ে তোলাই আমাদের লক্ষ্য।',
  about_long: 'আমরা বিশ্বাস করি, শিক্ষা কেবল পরীক্ষার ফলাফলে সীমাবদ্ধ নয় — চরিত্র, চিন্তা ও আচরণের পরিশীলনও শিক্ষার অংশ।\n\nএই ক্লাবের মাধ্যমে শিক্ষার্থীরা নিয়মিত আলোচনা, পাঠচক্র, প্রতিযোগিতা, সেবামূলক কার্যক্রম ও সাংস্কৃতিক আয়োজনে অংশ নেয়। ইসলামের সৌন্দর্য, ইতিহাস ও ঐতিহ্যকে নতুন প্রজন্মের কাছে সহজ ও আকর্ষণীয়ভাবে তুলে ধরাই আমাদের প্রচেষ্টা।\n\nক্লাবের দরজা কলেজের সকল আগ্রহী শিক্ষার্থীর জন্য খোলা।',
  objectives: [
    { title: 'জ্ঞানচর্চা', text: 'কুরআন, হাদিস, সিরাত ও ইসলামি সাহিত্যের নিয়মিত পাঠ ও আলোচনা।' },
    { title: 'চরিত্র গঠন', text: 'সততা, শৃঙ্খলা ও দায়িত্ববোধ — নৈতিক মূল্যবোধের চর্চা।' },
    { title: 'সেবা ও সহমর্মিতা', text: 'সমাজের পাশে দাঁড়াতে সেবামূলক ও সচেতনতামূলক কার্যক্রম।' },
    { title: 'সৃজনশীল সংস্কৃতি', text: 'লেখালেখি, কিরাত, হামদ-নাত, বক্তৃতা ও প্রতিযোগিতার মঞ্চ।' }
  ],
  pillars: [
    { en: 'Peace', bn: 'শান্তি', text: 'ইসলামের শান্তি, সহনশীলতা ও মানবিকতার বার্তা নিজের জীবনে ও সমাজে ছড়িয়ে দেওয়া।' },
    { en: 'Dawah', bn: 'দাওয়াহ', text: 'সুন্দর আচরণ, প্রজ্ঞা ও উত্তম উপস্থাপনার মাধ্যমে ইসলামের সঠিক পরিচয় তুলে ধরা।' },
    { en: 'Culture', bn: 'সংস্কৃতি', text: 'কিরাত, হামদ-নাত, লেখালেখি ও বক্তৃতার মাধ্যমে সুস্থ ও সৃজনশীল ইসলামি সংস্কৃতির চর্চা।' }
  ],
  notices: [], google_verification: '',
  prayer_fajr: 0, prayer_dhuhr: 0, prayer_asr: 0, prayer_maghrib: 0, prayer_isha: 0, asr_madhab: 'hanafi', hijri_offset: -1, form_script_url: '',
  email: '', phone: '', address: 'নৌবাহিনী কলেজ, ঢাকা\nঢাকা ক্যান্টনমেন্ট',
  facebook: '', youtube: '', instagram: '', whatsapp: '', site_url: ''
};
let S = { ...defaults };
try { S = { ...defaults, ...JSON.parse(fs.readFileSync(path.join(CONTENT, 'settings/site.json'), 'utf8')) };
  if (!S.pillars?.length) S.pillars = defaults.pillars; } catch { /* use defaults */ }
const SITE_URL = (process.env.URL || S.site_url || 'https://ncdicc.netlify.app').replace(/\/$/, '');
const abs = (p) => (/^https?:/.test(p) ? p : SITE_URL + p);

/* ───────────────────────── content ───────────────────────── */
function readDir(dir) {
  const d = path.join(CONTENT, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => /\.(md|markdown)$/i.test(f)).map((f) => {
    const { data, content } = matter(fs.readFileSync(path.join(d, f), 'utf8'));
    return { ...data, id: f.replace(/\.(md|markdown)$/i, ''), body: content };
  }).filter((x) => x.draft !== true);
}
const posts = readDir('posts').sort((a, b) => toDate(b.date) - toDate(a.date));
const activities = readDir('activities').sort((a, b) => toDate(b.date) - toDate(a.date));
const members = readDir('panel');
const mentors = readDir('mentors');
const sessions = [...new Set([...members, ...mentors].map((m) => String(m.session)))].sort().reverse();
members.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
mentors.sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));

/* ───────────────────────── images ───────────────────────── */
const IMG = new Map();
const RASTER = /\.(jpe?g|png|webp|avif|tiff?)$/i;
async function processImages() {
  const dir = path.join(STATIC, 'uploads');
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => !f.startsWith('.'));
  const jobs = files.map((f) => async () => {
    const src = path.join(dir, f);
    const key = '/uploads/' + f;
    if (!RASTER.test(f)) { fs.mkdirSync(path.join(DIST, 'uploads'), { recursive: true }); fs.copyFileSync(src, path.join(DIST, 'uploads', f)); return; }
    try {
      const m = await sharp(src).metadata();
      let [w, h] = [m.width, m.height];
      if (m.orientation >= 5) [w, h] = [h, w];
      const id = hash(key);
      const widths = [480, 960, 1600].filter((x) => x < w);
      widths.push(Math.min(w, 1600));
      const outW = widths[widths.length - 1];
      for (const x of widths) {
        await sharp(src).rotate().resize({ width: x, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(DIST, 'media', `${id}-${x}.webp`));
      }
      await sharp(src).rotate().resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile(path.join(DIST, 'media', `${id}-og.jpg`));
      const info = { id, widths, w: outW, h: Math.round((h / w) * outW), url: (x) => `/media/${id}-${x}.webp`, og: `/media/${id}-og.jpg` };
      IMG.set(key, info);
    } catch (e) { console.warn('! image skipped:', f, e.message); }
  });
  fs.mkdirSync(path.join(DIST, 'media'), { recursive: true });
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((j) => j()));
}
const lookup = (src) => IMG.get(src) || IMG.get(decodeURI(src || ''));

function img(src, alt = '', { sizes = '100vw', cls = '', eager = false } = {}) {
  if (!src) return '';
  const i = lookup(src);
  if (!i) return `<img src="${esc(src)}" alt="${esc(alt)}" class="${cls}" loading="lazy" decoding="async">`;
  const srcset = i.widths.map((w) => `${i.url(w)} ${w}w`).join(', ');
  const mid = i.widths[Math.min(1, i.widths.length - 1)];
  return `<img src="${i.url(mid)}" srcset="${srcset}" sizes="${sizes}" width="${i.w}" height="${i.h}" alt="${esc(alt)}" class="${cls}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
const largest = (src) => { const i = lookup(src); return i ? i.url(i.widths[i.widths.length - 1]) : src; };
const ogOf = (src) => { const i = lookup(src); return i ? i.og : null; };

function md(src) {
  return marked.parse(src || '', { gfm: true, breaks: false }).replace(/<img src="([^"]+)" alt="([^"]*)"(?: title="[^"]*")?\s*\/?>/g, (m, s, a) => img(s, unesc(a), { sizes: '(min-width:900px) 760px, 100vw' }));
}

/* ───────────────────────── layout ───────────────────────── */
const NAV = [
  ['home', '/', 'হোম'], ['about', '/about/', 'আমাদের সম্পর্কে'], ['activities', '/activities/', 'কার্যক্রম'], ['quiz', '/quiz/', 'কুইজ'],
  ['blog', '/blog/', 'ব্লগ'], ['panel', '/panel/', 'কমিটি'], ['gallery', '/gallery/', 'গ্যালারি'], ['contact', '/contact/', 'যোগাযোগ']
];

const cssFile = Buffer.concat([fs.readFileSync(path.join(SRC, 'fonts.css')), fs.readFileSync(path.join(SRC, 'main.css'))]);
const jsFile = fs.readFileSync(path.join(SRC, 'main.js'));
const CSS = `/assets/main.${hash(cssFile)}.css`;
const JS = `/assets/main.${hash(jsFile)}.js`;

const PRELOADER_CSS = `#preloader{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.6rem;background:radial-gradient(circle at 50% 38%,#10337f 0%,#071a45 55%,#030a1c 100%);clip-path:circle(150% at 50% 50%);transition:clip-path 1s cubic-bezier(.7,0,.2,1),opacity .9s ease .1s,visibility 0s linear 1s;color:#fff;font-family:'Hind Siliguri',system-ui,sans-serif}
.pl-skip #preloader,.no-js #preloader{display:none}#preloader.done{opacity:0;visibility:hidden;clip-path:circle(0% at 50% 50%)}
.pl-stage,.pl-text,.pl-words,.pl-bar{animation:pl-in 1s cubic-bezier(.2,.8,.2,1) both}.pl-text{animation-delay:.15s}.pl-words{animation-delay:.2s}.pl-bar{animation-delay:.25s}
@keyframes pl-in{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
.pl-stage{position:relative;width:min(270px,72vw);aspect-ratio:1;will-change:transform}
.pl-ring,.pl-orbit,.pl-sat,.pl-core{will-change:transform}.pl-ring{position:absolute;inset:0;width:100%;height:100%;animation:pl-spin 2.6s linear infinite}
.pl-track{fill:none;stroke:rgba(224,168,46,.2);stroke-width:2.5}
.pl-arc{fill:none;stroke:url(#plg);stroke-width:4;stroke-linecap:round;stroke-dasharray:190 400;animation:pl-dash 2.6s ease-in-out infinite}
.pl-orbit{position:absolute;inset:0;animation:pl-spin 7s linear infinite}
.pl-sat{position:absolute;left:50%;top:4%;width:27%;aspect-ratio:1;border-radius:50%;background:#fff;padding:2px;box-shadow:0 0 0 3px rgba(224,168,46,.9),0 8px 30px rgba(0,0,0,.45);animation:pl-sat 7s linear infinite}
.pl-sat img,.pl-core img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover}
.pl-core{position:absolute;left:50%;top:50%;width:58%;aspect-ratio:1;border-radius:50%;background:#fff;padding:3px;box-shadow:0 0 0 4px rgba(224,168,46,.95),0 0 60px rgba(31,92,230,.55);animation:pl-pulse 2.6s ease-in-out infinite}
.pl-text{text-align:center;line-height:1.5}.pl-text strong{display:block;font-size:1.15rem}.pl-text span{font-size:.92rem;color:#f1cf75}
.pl-words{display:flex;gap:.55rem;align-items:center;justify-content:center;font:600 1.05rem/1 'Hind Siliguri',system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;min-height:1.4rem;color:#fff}
.pl-words span{opacity:0;animation:pl-word .9s cubic-bezier(.2,.7,.2,1) forwards}.pl-words span:nth-child(1){animation-delay:.35s}.pl-words span:nth-child(3){animation-delay:1.2s}.pl-words span:nth-child(5){animation-delay:2.05s}
.pl-words .d{color:#e0a82e;letter-spacing:0;animation-name:pl-dot}.pl-words .d:nth-child(2){animation-delay:.9s}.pl-words .d:nth-child(4){animation-delay:1.75s}
@keyframes pl-word{0%{opacity:0;transform:translateY(14px);filter:blur(6px)}100%{opacity:1;transform:none;filter:none}}
@keyframes pl-dot{from{opacity:0}to{opacity:.9}}
.pl-bar{width:140px;height:3px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}.pl-bar i{display:block;height:100%;width:100%;border-radius:3px;background:linear-gradient(90deg,#e0a82e,#f1cf75);transform-origin:left;transform:scaleX(0);animation:pl-bar 3s cubic-bezier(.45,0,.2,1) .2s forwards}
@keyframes pl-spin{to{transform:rotate(360deg)}}
@keyframes pl-sat{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(-360deg)}}
@keyframes pl-dash{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-590}}
@keyframes pl-pulse{0%,100%{transform:translate(-50%,-50%) scale(.97)}50%{transform:translate(-50%,-50%) scale(1.035)}}
@keyframes pl-bar{to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.pl-words span{animation:none;opacity:1}.pl-ring,.pl-orbit,.pl-arc,.pl-core,.pl-bar i{animation:none;transform:none}.pl-sat{animation:none;transform:translate(-50%,-50%)}}`;

const PRELOADER = `<div id="preloader" role="status" aria-live="polite" aria-label="লোড হচ্ছে">
  <div class="pl-stage">
    <svg class="pl-ring" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="plg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0a82e"/><stop offset="1" stop-color="#4f86ff"/></linearGradient></defs><circle class="pl-track" cx="100" cy="100" r="92"/><circle class="pl-arc" cx="100" cy="100" r="92"/></svg>
    <div class="pl-orbit"><div class="pl-sat"><img src="/images/logo-college.webp" width="512" height="512" alt="নৌবাহিনী কলেজ ঢাকা লোগো"></div></div>
    <div class="pl-core"><img src="/images/logo-club.webp" width="512" height="512" alt="NCDICC লোগো" fetchpriority="high"></div>
  </div>
  <div class="pl-text"><strong>নৌবাহিনী কলেজ ঢাকা</strong><span>ইসলামিক কালচারাল ক্লাব</span></div>
  <div class="pl-words" aria-label="Peace, Dawah, Culture"><span>Peace</span><span class="d">•</span><span>Dawah</span><span class="d">•</span><span>Culture</span></div>
  <div class="pl-bar" aria-hidden="true"><i></i></div>
</div>
<script>(function(){var p=document.getElementById('preloader');if(!p||getComputedStyle(p).display==='none'){document.documentElement.classList.add('ready');return}var t0=Date.now(),done=false;function hide(){if(done)return;done=true;p.classList.add('done');setTimeout(function(){document.documentElement.classList.add('ready')},450);setTimeout(function(){if(p.parentNode)p.parentNode.removeChild(p)},1000)}function ready(){setTimeout(hide,Math.max(0,3100-(Date.now()-t0)))}if(document.readyState==='complete')ready();else window.addEventListener('load',ready);setTimeout(hide,7000)})();</script>`;

const ICON = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', activities: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  blog: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>', quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 0c0 1.7-2.5 2-2.5 3.5M12 17h.01"/>', panel: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M16 5.5a3 3 0 010 5M18 14.5c1.7.8 3 2.7 3 5.5"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>'
};
const BOTTOM = [['home', '/', 'হোম'], ['activities', '/activities/', 'কার্যক্রম'], ['blog', '/blog/', 'ব্লগ'], ['panel', '/panel/', 'কমিটি']];

function layout({ title, desc, url, image, nav, body, ld = [], type = 'website', noindex = false, scripts = '' }) {
  const full = title ? `${title} | ${S.short}` : `${S.short} — ${S.college_bn} ${S.club_bn}`;
  const d = desc || S.about_short;
  const og = image ? abs(image) : abs('/images/og-default.png');
  const social = ['facebook', 'youtube', 'instagram'].filter((k) => S[k]);
  return `<!doctype html>
<html lang="bn" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(clip(d, 160))}">
<link rel="canonical" href="${abs(url)}">
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index,follow,max-image-preview:large">'}
<meta name="theme-color" content="#071a45">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="${esc(S.club_en)}"><meta property="og:locale" content="bn_BD">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(clip(d, 200))}">
<meta property="og:url" content="${abs(url)}"><meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/images/icon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png"><link rel="apple-touch-icon" href="/images/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
${S.google_verification ? `<meta name="google-site-verification" content="${esc(S.google_verification)}">` : ''}
<link rel="alternate" type="application/rss+xml" title="${esc(S.short)} ব্লগ" href="/feed.xml">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/hind-siliguri-bengali-400-normal.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/hind-siliguri-bengali-600-normal.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/noto-serif-bengali-bengali-800-normal.woff2">
<link rel="preload" as="image" href="/images/logo-club.webp"><link rel="preload" as="image" href="/images/logo-college.webp">
<script>document.documentElement.className='js';try{var n=performance.getEntriesByType('navigation')[0],t=n&&n.type,r=document.referrer,internal=r&&new URL(r).origin===location.origin;if(t==='back_forward'||(t!=='reload'&&internal))document.documentElement.classList.add('pl-skip')}catch(e){}</script>
<style>${PRELOADER_CSS}</style>
<link rel="stylesheet" href="${CSS}">
${jsonLd({ '@context': 'https://schema.org', '@type': 'Organization', name: S.club_en, alternateName: [S.short, `${S.college_bn} ${S.club_bn}`], url: SITE_URL, logo: abs('/images/logo-club.png'), parentOrganization: { '@type': 'CollegeOrUniversity', name: S.college_bn }, ...(social.length ? { sameAs: social.map((k) => S[k]) } : {}) })}
${ld.map(jsonLd).join('\n')}
</head>
<body class="page-${nav || 'x'}">
${PRELOADER}
<a class="skip" href="#main">মূল অংশে যান</a>
<div id="progress" aria-hidden="true"></div>
${(S.notices || []).filter((n) => n && n.text).length ? `<div class="notice"><span class="notice-label">নোটিশ</span><div class="ticker"><div class="ticker-track">${[0, 1].map(() => S.notices.filter((n) => n && n.text).map((n) => (n.link ? `<a href="${esc(n.link)}">${esc(n.text)}</a>` : `<span>${esc(n.text)}</span>`)).join('')).join('')}</div></div></div>` : ''}
<header class="site-header">
  <div class="container header-in">
    <a class="brand" href="/" aria-label="${esc(S.short)} হোম">
      <span class="brand-logos"><img src="/images/icon-club-192.png" width="46" height="46" alt=""></span>
      <span class="brand-text"><strong>${esc(S.short)}</strong><small>${esc(S.club_bn)}</small></span>
    </a>
    <nav id="nav" class="nav" aria-label="প্রধান মেনু">
      ${NAV.map(([k, h, l]) => `<a href="${h}"${k === nav ? ' class="active" aria-current="page"' : ''}>${l}</a>`).join('')}
    </nav>
    <button class="nav-toggle" aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container foot-grid">
    <div class="foot-brand">
      <div class="brand-logos big"><img src="/images/icon-club-192.png" width="64" height="64" alt="NCDICC লোগো" loading="lazy"></div>
      <h3>${esc(S.college_bn)}<br>${esc(S.club_bn)}</h3>
      <p class="muted-light">${esc(S.club_en)}</p>
      <p class="motto">“পড়ো তোমার প্রভুর নামে”</p>
    </div>
    <div><h4>দ্রুত লিংক</h4><ul>${NAV.map(([, h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
    <div><h4>যোগাযোগ</h4><ul class="contact-list">
      <li>${addr(S.address)}</li>
      ${S.email ? `<li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>` : ''}
      ${S.phone ? `<li><a href="tel:${esc(S.phone)}">${esc(S.phone)}</a></li>` : ''}
    </ul>
    <div class="socials">${[['facebook', 'Facebook'], ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['whatsapp', 'WhatsApp']].filter(([k]) => S[k]).map(([k, l]) => `<a href="${esc(S[k])}" target="_blank" rel="noopener me">${l}</a>`).join('')}</div></div>
  </div>
  <div class="container foot-bottom"><span>© ${bnNum(new Date().getFullYear())} ${esc(S.short)} · সর্বস্বত্ব সংরক্ষিত</span><span>শিক্ষাই প্রগতি · <a href="/admin/" rel="nofollow">অ্যাডমিন</a></span></div>
</footer>
<nav class="bottom-nav" aria-label="দ্রুত মেনু">${BOTTOM.map(([k, h, l]) => `<a href="${h}"${k === nav ? ' class="active"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${l}</span></a>`).join('')}<button type="button" class="bn-more" aria-label="আরও মেনু"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.more}</svg><span>আরও</span></button></nav>
${scripts}<script src="${JS}" defer></script>
</body>
</html>`;
}

const pageHead = (kicker, title, sub = '') => `<section class="page-head"><div class="container"><p class="kicker">${kicker}</p><h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div></section>`;
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(u) })) });

/* ───────────────────────── components ───────────────────────── */
const fallbackCover = (label) => `<div class="cover-fallback" aria-hidden="true"><svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="1.4"><rect x="22" y="22" width="56" height="56"/><rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="12"/></g></svg><span>${esc(label || S.short)}</span></div>`;

function postCard(p) {
  const url = `/blog/${slugOf(p)}/`;
  const sum = p.summary || clip(strip(p.body), 130);
  return `<article class="card post-card reveal" data-cat="${esc(p.category || '')}" data-text="${esc((p.title + ' ' + sum + ' ' + (p.author || '')).toLowerCase())}">
  <a class="card-media" href="${url}" tabindex="-1" aria-hidden="true">${p.image ? img(p.image, p.title, { sizes: '(min-width:900px) 360px, 100vw' }) : fallbackCover(p.category)}</a>
  <div class="card-body"><div class="meta">${p.category ? `<span class="chip">${esc(p.category)}</span>` : ''}<time datetime="${iso(p.date)}">${fmtDate(p.date)}</time></div>
  <h3><a href="${url}">${esc(p.title)}</a></h3><p>${esc(sum)}</p>
  <div class="card-foot"><span>${p.author ? '✍ ' + esc(p.author) : ''}</span><a class="more" href="${url}">পড়ুন →</a></div></div></article>`;
}
function actCard(a) {
  const url = `/activities/${slugOf(a)}/`;
  const sum = a.summary || clip(strip(a.body), 130);
  const n = arr(a.gallery).length;
  return `<article class="card act-card reveal" data-cat="${esc(a.category || '')}">
  <a class="card-media" href="${url}" tabindex="-1" aria-hidden="true">${a.image ? img(a.image, a.title, { sizes: '(min-width:900px) 360px, 100vw' }) : fallbackCover(a.category)}${n ? `<span class="badge">📷 ${bnNum(n)}</span>` : ''}</a>
  <div class="card-body"><div class="meta">${a.category ? `<span class="chip gold">${esc(a.category)}</span>` : ''}<time datetime="${iso(a.date)}">${fmtDate(a.date)}</time></div>
  <h3><a href="${url}">${esc(a.title)}</a></h3>${a.location ? `<p class="loc">📍 ${esc(a.location)}</p>` : ''}<p>${esc(sum)}</p>
  <div class="card-foot"><span></span><a class="more" href="${url}">বিস্তারিত →</a></div></div></article>`;
}
function memberCard(m, lead = false) {
  return `<article class="member${lead ? ' lead' : ''} reveal">
  <div class="member-photo">${m.photo ? img(m.photo, m.name, { sizes: '(min-width:900px) 280px, 50vw' }) : `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="18"/><path d="M14 92c4-22 20-32 36-32s32 10 36 32z"/></svg>`}</div>
  <h3>${esc(m.name)}</h3><p class="role">${esc(m.designation)}</p>${m.batch ? `<p class="batch">${esc(m.batch)}</p>` : ''}
  ${m.facebook ? `<a class="fb" href="${esc(m.facebook)}" target="_blank" rel="noopener">Facebook ↗</a>` : ''}</article>`;
}
function mentorCard(m) {
  return `<article class="mentor reveal"><div class="mentor-photo">${m.photo ? img(m.photo, m.name, { sizes: '(min-width:900px) 260px, 50vw' }) : `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="18"/><path d="M14 92c4-22 20-32 36-32s32 10 36 32z"/></svg>`}</div>
  <span class="role-badge">${esc(m.role || 'মেন্টর')}</span><h3>${esc(m.name)}</h3>${m.designation ? `<p>${esc(m.designation)}</p>` : ''}</article>`;
}
const sessionLabel = (s) => bnNum(s);
const pager = (id) => `<div class="more-wrap"><button class="btn ghost" type="button" data-more="${id}" hidden>আরও দেখুন</button></div>`;

/* ───────────────────────── pages ───────────────────────── */
function home() {
  const cur = sessions[0];
  const curMembers = members.filter((m) => String(m.session) === cur);
  const galleryCount = activities.reduce((n, a) => n + arr(a.gallery).length + (a.image ? 1 : 0), 0);
  const stats = [[activities.length, 'কার্যক্রম'], [posts.length, 'প্রকাশিত লেখা'], [curMembers.length, 'বর্তমান কমিটির সদস্য'], [galleryCount, 'গ্যালারির ছবি']];
  const body = `
<section class="hero">
  <div class="hero-pattern" aria-hidden="true"></div>
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow" style="--i:0">${esc(S.college_bn)}</p>
      <h1 style="--i:1">${esc(S.club_bn)} <span class="accent">${esc(S.short)}</span></h1>
      <p class="hero-text" style="--i:2">${esc(S.hero_text)}</p>
      <div class="hero-cta" style="--i:3"><a class="btn primary" href="/activities/">আমাদের কার্যক্রম</a><a class="btn light" href="/contact/?subject=member">ক্লাবে যোগ দিন</a></div>
      <figure class="verse" style="--i:4"><blockquote>পড়ো তোমার প্রভুর নামে</blockquote><figcaption>— সূরা আলাক, আয়াত ১</figcaption></figure>
    </div>
    <div class="hero-art">
      <svg class="hero-star" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#e0a82e" stroke-width="1.2"><rect x="40" y="40" width="120" height="120"/><rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)"/><circle cx="100" cy="100" r="86" stroke-dasharray="2 6"/></g></svg>
      <img class="hero-logo main" src="/images/logo-club.webp" width="512" height="512" alt="" fetchpriority="high">
      <div class="hijri-card" id="hijri-card" data-hijri-offset="${Number(S.hijri_offset) || 0}">
        <svg class="hj-star" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="20" y="20" width="60" height="60"/><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)"/></g></svg>
        <div class="hj-top"><span class="hj-ar" lang="ar" dir="rtl">السلام عليكم ورحمة الله</span><span class="hj-wel" id="hj-greet">আসসালামু আলাইকুম · স্বাগতম</span></div>
        <div class="hj-main"><div class="hj-day" id="hj-day">··</div><div class="hj-mon"><b id="hj-month">হিজরি তারিখ</b><span id="hj-month-ar" lang="ar" dir="rtl"></span><em id="hj-year"></em></div></div>
        <div class="hj-sep"></div>
        <div class="hj-greg" id="hj-greg"></div>
        <div class="hj-now" id="hj-now"></div>
      </div>
    </div>
  </div>
</section>

<section class="strip"><div class="container strip-grid">
  <div class="stats">${stats.map(([n, l]) => `<div class="stat"><strong data-count="${n}">${bnNum(n)}</strong><span>${l}</span></div>`).join('')}</div>
  <div class="prayer" id="prayer" data-madhab="${esc(S.asr_madhab)}" data-off="${['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => Number(S['prayer_' + k]) || 0).join(',')}">
    <div class="prayer-head"><strong>নামাজের সময় · ঢাকা</strong><span id="prayer-date"></span></div>
    <div class="prayer-now"><span class="pn-label" id="pn-label">চলমান ওয়াক্ত</span><b id="pn-name">—</b><span class="pn-left" id="pn-left"></span></div>
    <div class="prayer-bar"><i id="pn-fill"></i></div>
    <div class="pn-next" id="pn-next"></div>
    <div class="prayer-list" id="prayer-list">${['ফজর', 'সূর্যোদয়', 'যোহর', 'আসর', 'মাগরিব', 'এশা'].map((n) => `<div><b>${n}</b><span>··:··</span></div>`).join('')}</div>
    <small>ঢাকার জন্য গণনা · স্থানীয় জামাত/ইসলামিক ফাউন্ডেশনের সময়সূচির সঙ্গে সামান্য পার্থক্য হতে পারে</small>
  </div>
</div></section>

<section class="section pillars-sec"><div class="container">
  <div class="sec-head center-head"><div><p class="kicker">আমাদের মূলমন্ত্র</p><h2>শান্তি · দাওয়াহ · সংস্কৃতি</h2></div></div>
  <div class="pillars snap">${S.pillars.map((x, i) => `<article class="pillar reveal" style="--d:${i * 0.12}s"><svg class="pillar-ico" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="24" y="24" width="52" height="52"/><rect x="24" y="24" width="52" height="52" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="${10 + i * 2}"/></g></svg><span class="pillar-en">${esc(x.en)}</span><h3>${esc(x.bn)}</h3><p>${esc(x.text)}</p></article>`).join('')}</div>
</div></section>

<section class="section tint"><div class="container about-grid">
  <div><p class="kicker">আমাদের পরিচয়</p><h2>জ্ঞান, চরিত্র ও সংস্কৃতির এক মিলনমেলা</h2><p>${esc(S.about_short)}</p><a class="btn outline" href="/about/">আরও জানুন</a></div>
  <div class="obj-grid">${S.objectives.map((o, i) => `<div class="obj reveal"><span class="obj-n">${bnNum(i + 1)}</span><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></div>`).join('')}</div>
</div></section>

<section class="section tint"><div class="container">
  <div class="sec-head"><div><p class="kicker">সাম্প্রতিক</p><h2>আমাদের কার্যক্রম</h2></div><a class="more" href="/activities/">সব কার্যক্রম →</a></div>
  ${activities.length ? `<div class="grid snap">${activities.slice(0, 3).map(actCard).join('')}</div>` : '<p class="empty">শীঘ্রই কার্যক্রম যুক্ত হবে।</p>'}
</div></section>

<section class="section"><div class="container">
  <div class="sec-head"><div><p class="kicker">লেখালেখি</p><h2>ব্লগ থেকে</h2></div><a class="more" href="/blog/">সব লেখা →</a></div>
  ${posts.length ? `<div class="grid snap">${posts.slice(0, 3).map(postCard).join('')}</div>` : '<p class="empty">শীঘ্রই লেখা প্রকাশিত হবে।</p>'}
</div></section>

${cur ? `<section class="section dark"><div class="container">
  <div class="sec-head"><div><p class="kicker">নেতৃত্ব</p><h2>কার্যনির্বাহী কমিটি ${sessionLabel(cur)}</h2></div><a class="more" href="/panel/">পূর্ণ কমিটি →</a></div>
  <div class="member-grid">${curMembers.slice(0, 4).map((m) => memberCard(m, false)).join('')}</div>
</div></section>` : ''}

<section class="cta"><div class="container cta-in">
  <div><h2>আপনিও হতে পারেন আমাদের পথচলার সঙ্গী</h2><p>সদস্য হতে চান, কিছু লিখতে চান কিংবা পরামর্শ দিতে চান — আমরা শুনতে চাই।</p></div>
  <div class="cta-btns"><a class="btn primary" href="/contact/?subject=member">সদস্য হতে চাই</a><a class="btn light" href="/contact/?subject=write">লেখা পাঠান</a></div>
</div></section>`;
  write('index.html', layout({ title: '', url: '/', nav: 'home', body, desc: S.about_short, scripts: '<script src="/vendor/adhan.umd.min.js" defer></script>\n' }));
}

function about() {
  const body = `${pageHead('আমাদের সম্পর্কে', `${esc(S.college_bn)} ${esc(S.club_bn)}`, esc(S.club_en))}
<section class="section"><div class="container narrow prose">${md(S.about_long)}</div></section>
<section class="section tint"><div class="container"><div class="sec-head"><div><p class="kicker">আমাদের লক্ষ্য</p><h2>কী নিয়ে কাজ করি</h2></div></div>
<div class="obj-grid four">${S.objectives.map((o, i) => `<div class="obj reveal"><span class="obj-n">${bnNum(i + 1)}</span><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></div>`).join('')}</div></div></section>
<section class="section"><div class="container narrow center"><div class="duo"><img src="/images/logo-club.webp" width="140" height="140" alt="NCDICC লোগো" loading="lazy"></div>
<h2>${esc(S.college_bn)}</h2><p class="muted">“শিক্ষাই প্রগতি”</p><a class="btn primary" href="/panel/">কার্যনির্বাহী কমিটি দেখুন</a></div></section>`;
  write('about/index.html', layout({ title: 'আমাদের সম্পর্কে', url: '/about/', nav: 'about', body, desc: S.about_short, ld: [crumbs([['হোম', '/'], ['আমাদের সম্পর্কে', '/about/']])] }));
}

const ACT_TYPES = [['কুরআন ও হাদিস চর্চা', '📖'], ['ইসলামিক কুইজ', '🧠'], ['ক্যাম্পেইন', '📣'], ['সেমিনার ও আলোচনা', '🎙'], ['প্রতিযোগিতা', '🏆'], ['সেবামূলক', '🤝'], ['ধর্মীয় অনুষ্ঠান', '🕌'], ['সাংস্কৃতিক', '🎨']];
function activitiesPages() {
  const cats = [...new Set(activities.map((a) => a.category).filter(Boolean))];
  const body = `${pageHead('কার্যক্রম', 'আমাদের কার্যক্রম', 'সেমিনার, প্রতিযোগিতা, সেবামূলক কাজ ও আয়োজনের ছবি ও বিবরণ।')}
<section class="section"><div class="container">
  <div class="types">${ACT_TYPES.map(([c, ic]) => { const n = activities.filter((a) => a.category === c).length; return `<a class="type" href="/activities/?cat=${encodeURIComponent(c)}" data-cat-link="${esc(c)}"><span class="type-ico" aria-hidden="true">${ic}</span><strong>${esc(c)}</strong><small>${n ? bnNum(n) + 'টি' : 'শীঘ্রই'}</small></a>`; }).join('')}</div>
  ${cats.length ? `<div class="filters" role="group" aria-label="ফিল্টার"><button class="chip-btn active" data-filter="">সব</button>${cats.map((c) => `<button class="chip-btn" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  ${activities.length ? `<div class="grid" id="act-grid" data-page="9">${activities.map(actCard).join('')}</div>${pager('act-grid')}` : '<p class="empty">এখনো কোনো কার্যক্রম যুক্ত হয়নি।</p>'}
</div></section>`;
  write('activities/index.html', layout({ title: 'কার্যক্রম', url: '/activities/', nav: 'activities', body, desc: 'NCDICC-এর সেমিনার, প্রতিযোগিতা, সেবামূলক কাজ ও অন্যান্য আয়োজনের ছবি ও বিবরণ।', ld: [crumbs([['হোম', '/'], ['কার্যক্রম', '/activities/']])] }));

  for (const a of activities) {
    const url = `/activities/${slugOf(a)}/`;
    const gal = arr(a.gallery).map((g) => (typeof g === 'string' ? { image: g } : g)).filter((g) => g.image);
    const all = [...(a.image ? [{ image: a.image }] : []), ...gal];
    const rel = activities.filter((x) => x !== a).slice(0, 3);
    const b = `${pageHead(`<a href="/activities/">কার্যক্রম</a> / ${esc(a.category || 'আয়োজন')}`, esc(a.title), '')}
<section class="section"><div class="container narrow">
  <div class="meta big"><time datetime="${iso(a.date)}">📅 ${fmtDate(a.date)}</time>${a.location ? `<span>📍 ${esc(a.location)}</span>` : ''}${a.category ? `<span class="chip gold">${esc(a.category)}</span>` : ''}</div>
  ${a.image ? `<figure class="cover">${img(a.image, a.title, { eager: true, sizes: '(min-width:900px) 900px, 100vw' })}</figure>` : ''}
  <div class="prose">${md(a.body) || `<p>${esc(a.summary || '')}</p>`}</div>
</div>
${gal.length ? `<div class="container"><h2 class="gal-title">ফটো গ্যালারি</h2><div class="masonry">${gal.map((g) => `<a href="${largest(g.image)}" data-lightbox="${esc(a.id)}" data-caption="${esc(g.caption || a.title)}">${img(g.image, g.caption || a.title, { sizes: '(min-width:900px) 33vw, 50vw' })}</a>`).join('')}</div></div>` : ''}
</section>
${rel.length ? `<section class="section tint"><div class="container"><div class="sec-head"><div><h2>আরও কার্যক্রম</h2></div></div><div class="grid">${rel.map(actCard).join('')}</div></div></section>` : ''}`;
    write(`activities/${slugOf(a)}/index.html`, layout({
      title: a.title, url, nav: 'activities', body: b, desc: a.summary || strip(a.body), type: 'article', image: ogOf(a.image) || (a.image && !lookup(a.image) ? a.image : null),
      ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, datePublished: iso(a.date), image: all.map((x) => abs(ogOf(x.image) || x.image)), author: { '@type': 'Organization', name: S.club_en }, mainEntityOfPage: abs(url) }, crumbs([['হোম', '/'], ['কার্যক্রম', '/activities/'], [a.title, url]])]
    }));
  }
}

function blogPages() {
  const cats = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  const body = `${pageHead('ব্লগ', 'লেখালেখি', 'ক্লাবের সদস্য ও শুভানুধ্যায়ীদের চিন্তা, গবেষণা ও অভিজ্ঞতার সংকলন।')}
<section class="section"><div class="container">
  <div class="toolbar"><input type="search" id="post-search" placeholder="লেখা খুঁজুন…" aria-label="লেখা খুঁজুন"><a class="btn outline sm" href="/contact/?subject=write">✍ লেখা জমা দিন</a></div>
  ${cats.length ? `<div class="filters" role="group" aria-label="বিভাগ"><button class="chip-btn active" data-filter="">সব</button>${cats.map((c) => `<button class="chip-btn" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  ${posts.length ? `<div class="grid" id="post-grid" data-page="9">${posts.map(postCard).join('')}</div><p class="empty" id="no-result" hidden>কোনো লেখা পাওয়া যায়নি।</p>${pager('post-grid')}` : '<p class="empty">এখনো কোনো লেখা প্রকাশিত হয়নি।</p>'}
</div></section>`;
  write('blog/index.html', layout({ title: 'ব্লগ', url: '/blog/', nav: 'blog', body, desc: 'NCDICC ব্লগ — ইসলামি জীবনদর্শন, শিক্ষা, সমাজ ও সংস্কৃতি নিয়ে শিক্ষার্থীদের লেখা।', ld: [crumbs([['হোম', '/'], ['ব্লগ', '/blog/']])] }));

  for (const p of posts) {
    const url = `/blog/${slugOf(p)}/`;
    const full = abs(url);
    const rel = (posts.filter((x) => x !== p && x.category && x.category === p.category).concat(posts.filter((x) => x !== p))).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
    const b = `<article>
<header class="post-head"><div class="container narrow"><p class="kicker"><a href="/blog/">ব্লগ</a>${p.category ? ` / ${esc(p.category)}` : ''}</p><h1>${esc(p.title)}</h1>
<div class="meta big"><time datetime="${iso(p.date)}">📅 ${fmtDate(p.date)}</time>${p.author ? `<span>✍ ${esc(p.author)}</span>` : ''}<span>⏱ ${bnNum(readMin(p.body))} মিনিটের পাঠ</span></div></div></header>
<div class="container narrow">
${p.image ? `<figure class="cover">${img(p.image, p.title, { eager: true, sizes: '(min-width:900px) 900px, 100vw' })}</figure>` : ''}
<div class="prose">${md(p.body)}</div>
${arr(p.tags).length ? `<div class="tags">${arr(p.tags).map((t) => `<span class="chip">#${esc(t)}</span>`).join('')}</div>` : ''}
<div class="share"><strong>শেয়ার করুন:</strong>
<a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(full)}" target="_blank" rel="noopener">Facebook</a>
<a href="https://wa.me/?text=${encodeURIComponent(p.title + ' ' + full)}" target="_blank" rel="noopener">WhatsApp</a>
<button type="button" data-copy="${esc(full)}">লিংক কপি</button></div>
</div></article>
${rel.length ? `<section class="section tint"><div class="container"><div class="sec-head"><div><h2>আরও পড়ুন</h2></div></div><div class="grid">${rel.map(postCard).join('')}</div></div></section>` : ''}`;
    write(`blog/${slugOf(p)}/index.html`, layout({
      title: p.title, url, nav: 'blog', body: b, desc: p.summary || strip(p.body), type: 'article', image: ogOf(p.image),
      ld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary || clip(strip(p.body), 160), datePublished: iso(p.date), dateModified: iso(p.date), image: p.image ? [abs(ogOf(p.image) || p.image)] : undefined, author: { '@type': 'Person', name: p.author || S.club_en }, publisher: { '@type': 'Organization', name: S.club_en, logo: { '@type': 'ImageObject', url: abs('/images/logo-club.png') } }, mainEntityOfPage: full, inLanguage: 'bn' }, crumbs([['হোম', '/'], ['ব্লগ', '/blog/'], [p.title, url]])]
    }));
  }
}

const quiz = readDir('quiz');
function quizPage() {
  const data = quiz.map((q) => ({ question: q.question, a: q.a, b: q.b, c: q.c, d: q.d, answer: String(q.answer || 'a').toLowerCase(), explanation: q.explanation || '' })).filter((q) => q.question && q.a && q.b);
  const body = `${pageHead('জ্ঞানের আসর', 'ইসলামিক কুইজ', 'নিজের ইসলামি জ্ঞান যাচাই করুন — প্রতিটি প্রশ্নের পর সঠিক উত্তর ও ব্যাখ্যা দেখুন।')}
<section class="section"><div class="container narrow"><div id="quiz" class="quiz"><p class="empty">কুইজ লোড হচ্ছে…</p></div>
<script type="application/json" id="quiz-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<noscript><p class="empty">কুইজ খেলতে JavaScript চালু থাকা প্রয়োজন।</p></noscript></div></section>`;
  write('quiz/index.html', layout({ title: 'ইসলামিক কুইজ', url: '/quiz/', nav: 'quiz', body, desc: 'NCDICC ইসলামিক কুইজ — নিজের ইসলামি জ্ঞান যাচাই করুন, প্রতিটি প্রশ্নের ব্যাখ্যাসহ।', scripts: '<script src="/assets/quiz.js" defer></script>\n', ld: [crumbs([['হোম', '/'], ['কুইজ', '/quiz/']])] }));
}

function panelPage() {
  const tabs = sessions.map((s) => `<button class="tab${s === sessions[0] ? ' active' : ''}" role="tab" data-session="${esc(s)}" aria-selected="${s === sessions[0]}">${sessionLabel(s)}</button>`).join('');
  const secs = sessions.map((s, i) => {
    const ms = members.filter((m) => String(m.session) === s);
    const mt = mentors.filter((m) => String(m.session) === s);
    return `<section class="panel-session" id="session-${esc(s)}" data-session="${esc(s)}" role="tabpanel"><h2 class="session-title">কার্যনির্বাহী কমিটি <span>${sessionLabel(s)}</span></h2>
    <div class="member-grid">${ms.map((m, j) => memberCard(m, j < 2)).join('')}</div>
    ${mt.length ? `<h3 class="sub-title center">ক্লাব মডারেটর</h3><div class="mentor-grid">${mt.slice(0, 1).map(mentorCard).join('')}</div>` : ''}</section>`;
  }).join('');
  const body = `${pageHead('নেতৃত্ব', 'কার্যনির্বাহী কমিটি', 'যাঁরা ক্লাবের পথচলাকে এগিয়ে নিচ্ছেন — কার্যনির্বাহী কমিটি ও ক্লাব মডারেটর।')}
<section class="section"><div class="container">${sessions.length ? `<div class="tabs" role="tablist" aria-label="সেশন">${tabs}</div>${secs}` : '<p class="empty">কমিটির তথ্য শীঘ্রই যুক্ত হবে।</p>'}</div></section>`;
  write('panel/index.html', layout({ title: 'কার্যনির্বাহী কমিটি', url: '/panel/', nav: 'panel', body, desc: `NCDICC কার্যনির্বাহী কমিটি ${sessions.map(bnNum).join(', ')} — সভাপতি, সাধারণ সম্পাদকসহ সকল সদস্যের তালিকা।`, ld: [crumbs([['হোম', '/'], ['কমিটি', '/panel/']])] }));
}

function galleryPage() {
  const items = [];
  for (const a of activities) {
    const list = [...(a.image ? [{ image: a.image }] : []), ...arr(a.gallery).map((g) => (typeof g === 'string' ? { image: g } : g))].filter((g) => g.image);
    for (const g of list) if (!items.find((x) => x.image === g.image)) items.push({ ...g, title: a.title, url: `/activities/${slugOf(a)}/` });
  }
  const body = `${pageHead('গ্যালারি', 'ফটো গ্যালারি', 'আমাদের বিভিন্ন আয়োজনের মুহূর্ত।')}
<section class="section"><div class="container">${items.length ? `<div class="masonry">${items.map((g) => `<a href="${largest(g.image)}" data-lightbox="all" data-caption="${esc(g.caption || g.title)}" data-link="${g.url}">${img(g.image, g.caption || g.title, { sizes: '(min-width:900px) 33vw, 50vw' })}</a>`).join('')}</div>` : '<p class="empty">কার্যক্রমে ছবি যুক্ত করলে এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।</p>'}</div></section>`;
  write('gallery/index.html', layout({ title: 'ফটো গ্যালারি', url: '/gallery/', nav: 'gallery', body, desc: 'NCDICC-এর বিভিন্ন কার্যক্রম ও আয়োজনের ফটো গ্যালারি।', ld: [crumbs([['হোম', '/'], ['গ্যালারি', '/gallery/']])] }));
}

function contactPages() {
  const body = `${pageHead('যোগাযোগ', 'আমাদের সঙ্গে যোগাযোগ করুন', 'সদস্যপদ, লেখা জমা, প্রশ্ন বা পরামর্শ — যেকোনো কিছুর জন্য লিখুন।')}
<section class="section"><div class="container contact-grid">
  <form name="contact" method="POST" action="/thanks/" data-netlify="true" netlify-honeypot="bot-field"${S.form_script_url ? ` data-sheet="${esc(S.form_script_url)}"` : ''} class="form">
    <input type="hidden" name="form-name" value="contact"><p class="hp"><label>এটি পূরণ করবেন না: <input name="bot-field"></label></p>
    <label>বিষয়<select name="subject" id="subject"><option value="member">সদস্য হতে চাই</option><option value="write">লেখা জমা দিতে চাই</option><option value="question">প্রশ্ন / পরামর্শ</option><option value="other">অন্যান্য</option></select></label>
    <label>আপনার নাম<input name="name" required autocomplete="name"></label>
    <div class="two"><label>রোল<input name="roll" required inputmode="numeric"></label><label>সেকশন<input name="section" required></label></div>
    <div class="two"><label>শ্রেণি / ব্যাচ<input name="batch"></label><label>হোয়াটসঅ্যাপ নম্বর<input name="whatsapp" type="tel" inputmode="tel" required placeholder="01XXXXXXXXX" autocomplete="tel"></label></div>
    <label>ইমেইল<input name="email" type="email" required autocomplete="email"></label>
    <label>বার্তা <span class="muted">(ঐচ্ছিক — লেখা জমা দিলে এখানে লিখুন)</span><textarea name="message" rows="5"></textarea></label>
    <button class="btn primary" type="submit">পাঠিয়ে দিন</button>
    <p class="form-msg" role="status" aria-live="polite" hidden></p>
  </form>
  <aside class="info"><h3>ক্লাব তথ্য</h3><ul>
    <li><strong>ঠিকানা</strong><span>${addr(S.address)}</span></li>
    ${S.email ? `<li><strong>ইমেইল</strong><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>` : ''}
    ${S.phone ? `<li><strong>ফোন</strong><a href="tel:${esc(S.phone)}">${esc(S.phone)}</a></li>` : ''}
    ${S.facebook ? `<li><strong>ফেসবুক</strong><a href="${esc(S.facebook)}" target="_blank" rel="noopener">পেজ দেখুন ↗</a></li>` : ''}
  </ul><p class="muted">ফর্ম জমা দিলে বার্তাটি সরাসরি ক্লাবের অ্যাডমিনের কাছে পৌঁছাবে।</p></aside>
</div></section>`;
  write('contact/index.html', layout({ title: 'যোগাযোগ', url: '/contact/', nav: 'contact', body, desc: 'NCDICC-এর সঙ্গে যোগাযোগ করুন — সদস্য হতে, লেখা পাঠাতে বা প্রশ্ন করতে।', ld: [crumbs([['হোম', '/'], ['যোগাযোগ', '/contact/']])] }));
  write('thanks/index.html', layout({ title: 'ধন্যবাদ', url: '/thanks/', nav: 'contact', noindex: true, body: `${pageHead('ধন্যবাদ', 'আপনার বার্তা পাঠানো হয়েছে', 'আমরা শীঘ্রই যোগাযোগ করব ইনশাআল্লাহ।')}<section class="section"><div class="container narrow center"><a class="btn primary" href="/">হোমে ফিরে যান</a></div></section>` }));
  write('404.html', layout({ title: 'পাতাটি পাওয়া যায়নি', url: '/404.html', noindex: true, body: `${pageHead('৪০৪', 'পাতাটি খুঁজে পাওয়া যায়নি', 'লিংকটি ভুল হতে পারে বা পাতাটি সরিয়ে ফেলা হয়েছে।')}<section class="section"><div class="container narrow center"><a class="btn primary" href="/">হোমে ফিরে যান</a></div></section>` }));
}

function seoFiles() {
  const urls = [['/', new Date()], ['/about/'], ['/activities/'], ['/blog/'], ['/panel/'], ['/gallery/'], ['/quiz/'], ['/contact/'], ['/quiz/'],
    ...activities.map((a) => [`/activities/${slugOf(a)}/`, a.date]), ...posts.map((p) => [`/blog/${slugOf(p)}/`, p.date])];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${abs(u)}</loc>${d ? `<lastmod>${iso(d).slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  const x = (s) => esc(s);
  write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${x(S.short)} ব্লগ</title><link>${SITE_URL}/blog/</link><description>${x(S.club_en)}</description><language>bn</language>\n${posts.slice(0, 20).map((p) => `<item><title>${x(p.title)}</title><link>${abs(`/blog/${slugOf(p)}/`)}</link><guid>${abs(`/blog/${slugOf(p)}/`)}</guid><pubDate>${toDate(p.date).toUTCString()}</pubDate><description>${x(p.summary || clip(strip(p.body), 200))}</description></item>`).join('\n')}\n</channel></rss>\n`);
}

/* ───────────────────────── run ───────────────────────── */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(STATIC, DIST, { recursive: true, filter: (s) => !s.startsWith(path.join(STATIC, 'uploads')) });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
fs.writeFileSync(path.join(DIST, CSS), cssFile);
fs.writeFileSync(path.join(DIST, JS), jsFile);
fs.writeFileSync(path.join(DIST, 'assets/site.css'), cssFile); // un-hashed copy used by the admin live preview
fs.copyFileSync(path.join(SRC, 'quiz.js'), path.join(DIST, 'assets/quiz.js'));
try { fs.writeFileSync(path.join(DIST, 'version.txt'), fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim() + '\n'); } catch { /* optional */ }
await processImages();
home(); about(); activitiesPages(); blogPages(); quizPage(); panelPage(); galleryPage(); contactPages(); seoFiles();
console.log(`✔ built: ${posts.length} posts, ${activities.length} activities, ${members.length} members, ${IMG.size} images → dist/ (${SITE_URL})`);
