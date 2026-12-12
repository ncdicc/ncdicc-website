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

## গ) পরে আমার (Claude-এর) নতুন আপডেট কীভাবে নেবেন — ডোমেইন একই থাকবে
ডোমেইন Netlify সাইটের সঙ্গে বাঁধা, কোড বদলালেও ঠিকানা বদলায় না।
1. নতুন **`NCDICC-code-update.zip`** পেলে unzip করুন।
2. GitHub repository-তে ঢুকে **Add file → Upload files** → ফাইলগুলো (`build.js`, `src/`, `static/` ইত্যাদি) টেনে ফেলুন → **Commit changes**। Netlify নিজে থেকে ১-২ মিনিটে নতুন ভার্সন লাইভ করবে।
3. ⚠️ **কখনো `content/` আর `static/uploads/` ফোল্ডার ওভাররাইট করবেন না** — ওখানে আপনাদের লেখা, ছবি, কমিটির তথ্য আছে। code-update zip-এ এই দুটো থাকেই না, তাই নিরাপদ।
4. ভুল হলে Netlify → Deploys → আগের ডিপ্লয়ে **Publish deploy** চাপলেই আগের অবস্থায় ফেরা যায়।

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
