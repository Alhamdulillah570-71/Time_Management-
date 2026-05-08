# 🌙 بەڕێوەبردنی کات | Time Management

ئەپێکی پڕۆفیشناڵ بۆ بەڕێوەبردنی کاتی ڕۆژانە بە پێی کاتی نوێژەکانی پێنج‌گانە، بە دیزاینی **Midnight Mosque** و پشتیوانی تەواو لە PWA.

---

## 📱 سکرین‌شۆتەکان

ئەپەکە لە مۆبایلی iOS و Android بە تەواوی کاردەکات و دەتوانرێت وەک ئەپ زیاد بکرێت بۆ سەری شاشە (Add to Home Screen).

---

## ✨ تایبەتمەندیەکان

### 🕌 سیستەمی نوێژ
- ✅ **کاتی نوێژەکانی ٥گانە** بە پێی شوێنی تۆ (دۆزینەوەی خۆکار یان بە دەست)
- ✅ **١٤ شێوازی هەژماردن** (لیگی موسڵمانانی جیهان، میسر، تورکیا...)
- ✅ **بەرواری هیجری** لەگەڵ ڕۆژی میلادی
- ✅ **پێش-ئاگاداری** ٥-٣٠ خولەک پێش هەر نوێژێک

### 📋 پلانکردن
- ✅ **٦ بلۆکی ڕۆژ** (پێش بەیانی + ٥ نێوانی نوێژەکان + پاش عیشا)
- ✅ **چالاکی بە کاتی دەستپێک و کۆتایی** + کاتیگۆری ٩‌گانە
- ✅ **تێمپلەیتی دووبارە** بۆ ڕۆژەکانی لێک هاوشێوە
- ✅ **Drag & sort** بەپێی کات بە شێوەی خۆکار

### 📊 پێداچوونەوە
- ✅ پلانی ڕۆژانە / هەفتانە / مانگانە
- ✅ ئاماری گشتی + سەرکەوتنی نوێژ + کات
- ✅ دابەشبوونی کاتیگۆریەکان (Pie chart مانا)
- ✅ **سیستەمی Streak 🔥** — زنجیرەی ڕۆژەکانی پەیڕەوکردن

### 🔔 ئاگاداری
- ✅ نۆتیفیکەیشن لە کاتی نوێژەکان
- ✅ نۆتیفیکەیشن لە کاتی هەر چالاکیێک
- ✅ ٣ شێوازی دەنگ: بێدەنگ / تەکبیری کورت / ئەزانی تەواو
- ✅ Vibration

### 💾 داتا
- ✅ هەموو داتاکان لە ئامێرەکەتدا هەڵ‌دەگیرێن (LocalStorage)
- ✅ Export / Import بە JSON
- ✅ کارکردن بە ئۆفلاین

### 📲 PWA
- ✅ Add to Home Screen
- ✅ Service Worker بۆ کاش
- ✅ Maskable icon بۆ Android
- ✅ Apple Touch Icon بۆ iOS
- ✅ App Shortcuts (long-press لە سەر ئایکۆن)

---

## 📂 فایلەکان

```
time-management/
├── index.html              ← فایلی سەرەکی
├── styles.css              ← ستایلی کۆ
├── app.js                  ← لۆجیکی ئەپ (٢٥٠٠+ هێڵ)
├── service-worker.js       ← Service Worker
├── manifest.json           ← PWA manifest
├── icon.svg                ← ئایکۆنی سەرچاوە
├── icon-192.png            ← ئایکۆنی ٱندرۆید
├── icon-512.png            ← ئایکۆنی ٱندرۆید (HD)
├── icon-maskable.png       ← ئایکۆنی Maskable
├── apple-touch-icon.png    ← ئایکۆنی iOS
└── favicon-32.png          ← Favicon
```

---

## 🚀 هۆست کردن لە GitHub Pages (پێشنیار)

### هەنگاو ١: ڕیپۆ دروست بکە
١. بڕۆ بۆ [github.com/new](https://github.com/new)
٢. ناوێک هەڵبژێرە بۆ نموونە: `time-management`
٣. **Public** بکە (پێویستە بۆ GitHub Pages بەخۆڕایی)
٤. **Create repository**

### هەنگاو ٢: فایلەکان بار بکە
بە دوو شێواز دەکرێت:

**شێوازی ١: ڕاستەوخۆ لە ڕووکاری گێت‌هاب**
١. لە سەر ڕیپۆ کلیک بکە **Add file → Upload files**
٢. هەموو ١١ فایلەکە (HTML, CSS, JS, JSON, PNG, SVG) drag بکە
٣. **Commit changes**

**شێوازی ٢: لە تێرمیناڵەوە**
```bash
cd /path/to/time-management
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/time-management.git
git push -u origin main
```

### هەنگاو ٣: GitHub Pages چالاک بکە
١. بڕۆ بۆ **Settings** ـی ڕیپۆ
٢. لە لیستی چەپ کلیک لە **Pages**
٣. لە بەشی **Source** هەڵبژێرە: **Deploy from a branch**
٤. **Branch**: `main`، **Folder**: `/ (root)`
٥. کلیک **Save**
٦. ٢-٣ خولەک چاوەڕێ بکە تا یەکەم build تەواو ببێت

### هەنگاو ٤: لینکی ئەپ
لینکی ئەپ دەبێت:
```
https://USERNAME.github.io/time-management/
```

---

## 📲 چۆن Add to Home Screen بکرێت

### بۆ iOS (Safari)
١. لینکی ئەپ بکەرەوە لە **Safari** (Chrome ناتوانێت)
٢. کلیک بکە لە دوگمەی **Share** (📤)
٣. **Add to Home Screen**
٤. ناو دەبێت بە "Time Management"
٥. کلیک **Add**

### بۆ Android (Chrome)
١. لینکی ئەپ بکەرەوە لە **Chrome**
٢. خۆکار پۆپ‌ئەپێک دەردەکەوێت — **Install** بکە
٣. ئەگەر نا، کلیک لە **⋮ (Menu) → Install app**
٤. تەواو! ئەپەکە لە سەری شاشەتە

---

## 🛠️ هۆست کردن لە شوێنی دیکە

ئەپەکە لە هەر هۆستێکی static کار دەکات:

| هۆست | تایبەتمەندی | لینک |
|------|-----------|------|
| **GitHub Pages** | بەخۆڕایی، HTTPS، CI/CD | [pages.github.com](https://pages.github.com) |
| **Netlify** | بەخۆڕایی، Drag & drop | [netlify.com](https://netlify.com) |
| **Vercel** | بەخۆڕایی، خێرا | [vercel.com](https://vercel.com) |
| **Cloudflare Pages** | بەخۆڕایی، CDN جیهانی | [pages.cloudflare.com](https://pages.cloudflare.com) |

⚠️ **گرنگ:** بۆ ئەوەی PWA و نۆتیفیکەیشن کار بکەن، پێویستە **HTTPS** بێت — هەر چوار هۆستەکانی سەرەوە بەخۆڕایی HTTPS دابین دەکەن.

---

## 🎨 تایبەتمەندیە تەکنیکیەکان

### تەکنەلۆجیا
- **Vanilla JavaScript** — بێ فرامۆرک، خێرا، سادە
- **CSS Custom Properties** — تیمی دیزاین گونجاو
- **Aladhan API** — بۆ کاتی نوێژەکان ([aladhan.com](https://aladhan.com/))
- **BigDataCloud API** — بۆ گەڕاندنی ناوی شار لە کۆردیناتەوە
- **Nominatim (OpenStreetMap)** — بۆ گەڕان بە دەست
- **Notification API + Service Worker** — بۆ ئاگاداری

### دیزاین
- **پاشبنەما:** ڕەشی شەوگار (`#0a0e27`) لەگەڵ ئەستێرە
- **ئاکسێنت:** زێڕی شاهانە (`#d4af37` ، `#f4d06f`)
- **هەر نوێژێک ڕەنگێکی هەیە:** بەیانی شین، نیوەڕۆ زەرد، عەسر پرتەقاڵی، مەغریب مۆر، عیشا شینی شەو
- **تایپۆگرافی:** Vazirmatn (کوردی) + Amiri (عەرەبی)
- **Glassmorphism** + **Glow effects** + **Smooth animations**

### پشتگیری بڕاوزەرەکان
- ✅ Safari iOS 14+
- ✅ Chrome Android 90+
- ✅ Edge / Chrome / Firefox / Opera (هەموو وەشانە نوێیەکان)

---

## 🐛 چارەسەرکردنی کێشە

### نۆتیفیکەیشن کار ناکات
1. لە **Settings** ـی بڕاوزەر، ڕێگە بە نۆتیفیکەیشن بدە
2. لە iOS، پێویستە یەکەم جار ئەپەکە بە **Add to Home Screen** زیاد بکەیت
3. پشتڕاست بکەرەوە کە لە Settings ـی ئەپ توگل ـی نۆتیفیکەیشن چالاکە

### کاتی نوێژ نادرکێت
1. پشتڕاست بکەرەوە کە ئینتەرنێتت هەیە (یەکەم جار)
2. ڕێگە بە دۆزینەوەی شوێن بدە، یان شار بە دەست بنووسە
3. ئەگەر کێشە مایەوە، شێوازی هەژماردن بگۆڕە لە Settings

### دواتر بەبێ ئینتەرنێت کار دەکات؟
بەڵێ! ئەپەکە کاتی نوێژەکان کاش دەکات و دەتوانیت بەبێ ئینتەرنێت بەکاری بهێنیت. تەنها یەکەم جار پێویستە ئینتەرنێتت بێت.

---

## 📜 پەرستن

- **Aladhan API** — بەخۆڕایی، باوەڕپێکراو
- **BigDataCloud** — Reverse geocoding بەخۆڕایی
- **Nominatim** — OpenStreetMap بۆ گەڕان

---

## 🤲 «وَأَقِمِ الصَّلَاةَ لِذِكْرِي»

ئەم ئەپە بنیاد نراوە بۆ ئەوەی یارمەتیمان بدات لە ڕێکخستنی ژیان لەگەڵ نوێژەکان — بنکەی ژیانی موسڵمان.

**Itqana Company 2026**
