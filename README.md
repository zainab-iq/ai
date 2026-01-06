# Formal Letter Generator | مُحوّل الرسائل الرسمية

تطبيق ويب لتحويل النص العادي إلى رسائل رسمية احترافية باستخدام الذكاء الاصطناعي Gemini 2.5 Flash.

![Preview](preview.png)

## ✨ المميزات

- 🎨 واجهة عربية احترافية مع تصميم عصري
- 🤖 تكامل مع Gemini 2.5 Flash API
- 🔒 حماية مفتاح API عبر Cloudflare Worker
- 📋 نسخ وتنزيل الرسائل
- 📜 سجل آخر 5 توليدات
- 🚀 نشر تلقائي عبر GitHub Actions

## 🛠️ التقنيات

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Cloudflare Workers
- **AI**: Google Gemini 2.5 Flash
- **Hosting**: GitHub Pages + Cloudflare

## 📦 التثبيت والتشغيل

### 1. تثبيت المتطلبات

```bash
cd formal-letter-generator
npm install
```

### 2. تشغيل محلياً

```bash
npm run dev
```

ثم افتح المتصفح على: http://localhost:5173

### 3. نشر الـ Backend (Cloudflare Worker)

```bash
# تثبيت Wrangler
npm install -g wrangler

# تسجيل الدخول
wrangler login

# إضافة مفتاح الـ API
wrangler secret put GEMINI_API_KEY
# الصق المفتاح عند السؤال

# نشر Worker
cd worker
wrangler deploy
```

### 4. تحديث رابط الـ Worker

بعد النشر، حدّث `WORKER_URL` في ملف `src/App.jsx`:

```javascript
const WORKER_URL = 'https://formal-letter-api.YOUR_SUBDOMAIN.workers.dev'
```

### 5. نشر الـ Frontend (GitHub Pages)

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

سيتم النشر تلقائياً عبر GitHub Actions.

## 🔐 الأمان

- مفتاح الـ API مخزن كـ Secret في Cloudflare فقط
- Rate Limiting: 10 طلبات/دقيقة/IP
- التحقق من طول الإدخال (max 5000 حرف)
- CORS محدد

## 📝 License

MIT
