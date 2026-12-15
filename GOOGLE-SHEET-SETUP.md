# ফর্মের উত্তর Google Sheet-এ + ইমেইলে নোটিফিকেশন (একবারের সেটআপ, ~১০ মিনিট)

১. https://sheets.google.com → **Blank** শিট খুলুন → নাম দিন "NCDICC সদস্য আবেদন"।
২. ওপরের মেনু **Extensions → Apps Script**।
৩. সব লেখা মুছে নিচের কোড বসান। প্রথম লাইনের `EMAILS` এ আপনার ইমেইল দিন (একাধিক হলে কমা দিয়ে)।

```js
var EMAILS = 'আপনার-ইমেইল@gmail.com';   // নোটিফিকেশন যাদের কাছে যাবে
var HEAD = ['সময়','বিষয়','নাম','রোল','সেকশন','ব্যাচ','হোয়াটসঅ্যাপ','ইমেইল','বার্তা','স্ট্যাটাস'];

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput('bad'); }
  var sh = SpreadsheetApp.getActiveSheet();
  if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.getRange(1,1,1,HEAD.length).setFontWeight('bold'); sh.setFrozenRows(1); }
  var subj = { member: 'সদস্য হতে চাই', write: 'লেখা জমা', other: 'অন্যান্য' }[d.subject] || d.subject || '';
  var row = [new Date(), subj, d.name||'', d.roll||'', d.section||'', d.batch||'', d.whatsapp||'', d.email||'', d.message||'', 'অপেক্ষমাণ'];
  sh.appendRow(row);
  var body = 'নতুন ' + subj + ' আবেদন\n\nনাম: ' + (d.name||'') + '\nরোল: ' + (d.roll||'') + '\nসেকশন: ' + (d.section||'') +
    '\nব্যাচ: ' + (d.batch||'') + '\nহোয়াটসঅ্যাপ: ' + (d.whatsapp||'') + '\nইমেইল: ' + (d.email||'') + '\n\nবার্তা:\n' + (d.message||'') +
    '\n\nঅনুমোদন দিতে শিটের "স্ট্যাটাস" ঘরে "অনুমোদিত" লিখুন:\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl();
  MailApp.sendEmail(EMAILS, 'NCDICC: নতুন ' + subj + ' — ' + (d.name||''), body);
  return ContentService.createTextOutput('ok');
}
```

৪. 💾 Save। তারপর **Deploy → New deployment** → ⚙ ধরন **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   → **Deploy** → Google অনুমতি চাইবে: **Authorize access → (Advanced → Go to … unsafe) → Allow** (এটা আপনারই স্ক্রিপ্ট, নিরাপদ)।
৫. যে **Web app URL** (`https://script.google.com/macros/s/.../exec`) পাবেন সেটা কপি করুন।
৬. সাইটের `/admin/` → ⚙ সাইট সেটিংস → **Google Sheet ফর্ম লিংক** ঘরে বসিয়ে Publish।
৭. টেস্ট: সাইটের যোগাযোগ ফর্ম পূরণ করে পাঠান → শিটে নতুন সারি আর ইমেইল আসবে।

কোড বদলালে: Deploy → **Manage deployments → ✏ → New version → Deploy** (URL একই থাকে)।
