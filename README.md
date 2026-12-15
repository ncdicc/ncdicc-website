# NCDICC ওয়েবসাইট — লাইভ, SEO ও আপডেট গাইড

## ক) প্রথমবার লাইভ করা (একবারই, ~২০ মিনিট)
1. **GitHub** (github.com) এ ফ্রি অ্যাকাউন্ট → **New repository** → নাম `ncdicc-website`।
2. এই zip-এর ভেতরের `site` ফোল্ডারের **ভেতরের সব ফাইল** repository-তে আপলোড করুন (**Add file → Upload files**; ফোল্ডারসহ টেনে এনে ফেলুন)।
3. `static/admin/config.yml` ফাইলে `YOUR_GITHUB_USERNAME/ncdicc-website` লাইনে আপনার GitHub username বসান (GitHub-এই ফাইল খুলে ✏️ Edit করা যায়)।
4. **Netlify** (netlify.com) → "Sign up with GitHub" → **Add new site → Import an existing project → GitHub → ncdicc-website** → **Deploy**।
5. **Site configuration → Change site name** → `ncdicc` → ঠিকানা: **https://ncdicc.netlify.app** (ফ্রি ডোমেইন; নেওয়া থাকলে `ncdicc-club` ইত্যাদি)।

## খ) অ্যাডমিন প্যানেল চালু (ছবি/লেখা দেওয়ার জন্য)
1. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**: Homepage URL = আপনার সাইট ঠিকানা; Callback URL = `https://api.netlify.com/auth/done` → তৈরি করে **Client ID** আর **Client Secret** নিন।
2. Netlify → **Site configuration → Access & security → OAuth → Install provider → GitHub** → ID/Secret বসান।
3. **https://আপনার-সাইট/admin/** → Login with GitHub। এখানে: ✍ ব্লগ · 📸 কার্যক্রম · 👥 কার্যনির্বাহী কমিটি · 🎓 মডারেটর ও মেন্টর · ⚙ সাইট সেটিংস।
4. **Publish** চাপলে ১-২ মিনিটে সাইটে আপডেট দেখা যায়। অন্য মডারেটর যোগ করতে তাদের GitHub অ্যাকাউন্ট repository-তে Collaborator করুন।

## গ) আপডেট নেওয়ার সবচেয়ে সহজ নিয়ম (ডোমেইন একই থাকবে)
1. আমি `NCDICC-update-vN.zip` দিলে → কম্পিউটারে **Extract** করুন।
2. GitHub repository খুলুন → **Add file → Upload files** → Extract করা ফোল্ডারের **ভেতরের সবকিছু** (ফোল্ডার সহ) টেনে ফেলুন → **Commit changes**।
3. ১-২ মিনিট অপেক্ষা করুন। Netlify নিজে সাইট আপডেট করে। ঠিকানা একই থাকে।
4. আপডেট জিপে আপনাদের লেখা/ছবি (`content/`, `static/uploads/`) আর `static/admin/repo.js` থাকে না — তাই ওগুলো কখনো মুছে যায় না।
5. কিছু ভুল হলে: Netlify → Deploys → আগের ডিপ্লয়ে **Publish deploy**।
6. সাইটে কোন ভার্সন চলছে দেখতে: `আপনার-সাইট/version.txt` অথবা `/admin/hub.html`।

## গ-১) একবারের কাজ: নিজের GitHub username বসানো (v3 থেকে)
GitHub-এ `static/admin/repo.js` ফাইল খুলে ✏️ চাপুন → `YOUR_GITHUB_USERNAME` জায়গায় আপনার username লিখুন (যেমন `rahim123/ncdicc-website`) → Commit। এরপর আর কখনো এটা বদলাতে হবে না।

## গ-২) Join form (সদস্য ফরম) কাজ না করলে — Netlify-তে একবার চালু করুন
Netlify → আপনার সাইট → **Project configuration → Forms → Enable form detection** → তারপর **Deploys → Trigger deploy → Deploy site**। ফরমের উত্তর আসবে **Forms** ট্যাবে; ইমেইল নোটিফিকেশনও ওখানে (Form notifications) চালু করা যায়।

## গ-৩) নতুন ফিচার (v3)
- **নামাজের সময়**: ঢাকা ভিত্তিক (Karachi পদ্ধতি, হানাফি আসর)। বর্তমান ওয়াক্ত হাইলাইট হয়। মসজিদ/ইসলামিক ফাউন্ডেশনের সময়ের সাথে মেলাতে: অ্যাডমিন → ⚙ সাইট সেটিংস → ফজর/যোহর/আসর/মাগরিব/এশা মিনিট সমন্বয়।
- **হিজরি তারিখ**: চাঁদ দেখা অনুযায়ী ±১ দিন সমন্বয় করা যায় (সাইট সেটিংস → হিজরি তারিখ সমন্বয়)।
- **কুইজ**: অ্যাডমিন → 🧠 কুইজ প্রশ্ন থেকে প্রশ্ন যোগ করলে `/quiz/` পেজে আসে।
- **ফটোকার্ড মেকার**: `আপনার-সাইট/admin/card/` — ফেসবুক পোস্ট/স্টোরি/কভারের কার্ড বানিয়ে PNG নামান।
- **অ্যাডমিন হাব**: `আপনার-সাইট/admin/hub.html` — এক ক্লিকে নতুন লেখা/কার্যক্রম/কুইজ/কার্ড।
- ফোনে নিচে অ্যাপ-স্টাইল নেভিগেশন বার; ক্লাব মডারেটর শুধু কমিটির নিচে (১ জন)।

## ঘ) SEO — লাইভ হওয়ার পর যা করবেন
কোডে আগে থেকেই আছে: প্রতি পেজে আলাদা টাইটেল/ডেসক্রিপশন, Open Graph (ফেসবুক/হোয়াটসঅ্যাপ প্রিভিউ), JSON-LD, `sitemap.xml`, `robots.txt`, RSS, দ্রুত লোডের জন্য ছবি স্বয়ংক্রিয় অপটিমাইজ।
আপনার করণীয়:
1. **Google Search Console** (search.google.com/search-console) → Add property → **URL prefix** → সাইট ঠিকানা → Verify করার **HTML tag** পদ্ধতিতে `content="..."` এর ভেতরের কোডটি অ্যাডমিন → ⚙ সাইট সেটিংস → "Google Search Console ভেরিফিকেশন কোড" এ বসিয়ে Publish করুন, তারপর Verify চাপুন।
2. Search Console → **Sitemaps** → `sitemap.xml` জমা দিন। হোমপেজ, ব্লগ ও কার্যক্রমের URL "URL inspection" থেকে **Request indexing** করুন।
3. নিয়মিত লিখুন: প্রতিটি ব্লগে **সারসংক্ষেপ**, **কভার ছবি** আর **ইংরেজি স্লাগ** (যেমন `ramadan-preparation`) দিন; ছবিতে অর্থপূর্ণ ক্যাপশন দিন।
4. ক্লাবের ফেসবুক পেজ/গ্রুপ, কলেজের ওয়েবসাইট/পেজ থেকে এই সাইটের লিংক দিন (backlink) — এটা র‍্যাঙ্কিংয়ে সবচেয়ে কার্যকর।
5. "NCDICC", "নৌবাহিনী কলেজ ঢাকা ইসলামিক কালচারাল ক্লাব" — এই নামগুলো ব্লগ/পরিচিতিতে স্বাভাবিকভাবে ব্যবহার করুন।

## ঙ) কী কীভাবে যোগ করবেন
- **কার্যক্রম**: 📸 → New → নাম, তারিখ, কভার ছবি, বিবরণ; গ্যালারিতে "Add" চেপে একের পর এক ছবি।
- **কমিটি**: 👥 → সেশন (2025-26 / 2026-27…) → নাম, পদবি, ছবি, ক্রম (১ = সবার আগে)।
- **মডারেটর/মেন্টর (শিক্ষক)**: 🎓 → সেশন, নাম, দায়িত্ব (মডারেটর/মেন্টর/উপদেষ্টা), পদবি-বিভাগ, ছবি। কমিটির ওপরে আলাদা সেকশনে দেখাবে।
- **নোটিশ বোর্ড**: ⚙ সেটিংস → নোটিশ বোর্ড → লিখলে সব পেজের ওপরে চলমান নোটিশ দেখাবে।
- নমুনা (নামে "নমুনা"/"নাম যুক্ত করুন") এন্ট্রিগুলো বদলে নিন বা মুছুন।
- **যোগাযোগ/সদস্যপদ ফর্ম** Netlify Forms-এ জমা পড়ে (Netlify → Forms)। ইমেইল নোটিফিকেশন: Forms → Settings & usage → Form notifications।

## নিজের কম্পিউটারে চালানো
```
npm install
npm start      # http://localhost:8080
```

## ফর্ম → Google Sheet + ইমেইল
`GOOGLE-SHEET-SETUP.md` ফাইলের ধাপগুলো একবার করুন। তারপর অ্যাডমিনের সাইট সেটিংসে Google Sheet ফর্ম লিংক বসান।
