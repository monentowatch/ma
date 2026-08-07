# النشر — MOMENTO

**الرابط الإنتاجي:** https://noureddinelmobaraki-web.github.io/monento/
**المستودع:** https://github.com/noureddinelmobaraki-web/monento

## ⚙️ مسار القاعدة (`base`)

قيمة واحدة تحكم كل شيء: `/monento/` — وهي تطابق اسم المستودع حرفياً.

| الملف | الموضع |
| --- | --- |
| `vite.config.ts` | القيمة الافتراضية لـ `base` |
| `.github/workflows/deploy.yml` | `VITE_BASE_PATH` + خطوة الحارس |
| `.github/workflows/quality.yml` | `VITE_BASE_PATH` |
| `playwright.config.ts` | `baseURL` و `url` |

إن غيّرت اسم المستودع، **غيّر الأربعة معاً**. خطوة الحارس تجعل CI يفشل فوراً إن اختلفت إحداها.

## 🚀 خطوات النشر

1. `Settings ← Pages ← Source = GitHub Actions` — **خطوة يدوية إجبارية مرة واحدة.**
2. ادفع إلى `main`. يعمل `deploy.yml` تلقائياً.
3. تابع التقدم في تبويب **Actions**.

لا يحتاج هذا المشروع أي سر (secret).

## 🌐 معمارية الصور

الـ351 صورة ليست في هذا المستودع. تُحمَّل من:

- `https://cdn.jsdelivr.net/gh/noureddinelmobaraki-web/nl-audio-cdn@main/watch`
- واحتياطياً من `raw.githubusercontent.com`

إضافةً إلى ذلك، `index.html` يحمّل صورتي البوابة من `noureddinelmobaraki-web.github.io/nl-audio-cdn/`.

> ⚠️ **يجب أن يبقى مستودع `nl-audio-cdn` عاماً وصفحاته (Pages) مفعّلة.**
> حذفه أو جعله خاصاً يكسر كل صور المتجر.

## 🧪 البناء محلياً

```bash
npm ci
VITE_BASE_PATH=/monento/ npm run build
npm run preview -- --port 4173
```

ثم افتح `http://localhost:4173/monento/`.

## 🧯 حل المشكلات

| العرض | السبب المحتمل | الحل |
|---|---|---|
| صفحة بيضاء | `base` لا يطابق مسار النشر | وحّد المواضع الأربعة |
| `process is not defined` | حُذف `define` من `vite.config.ts` | أعده — `watches.ts:133,170` يحتاجانه |
| الصور لا تظهر | `nl-audio-cdn` خاص أو محذوف | أعده عاماً |
| `Failed to create deployment (404)` | مصدر Pages غير مضبوط | نفّذ الخطوة 1 |
| اختبارات e2e تفشل | `playwright.config.ts` لا يطابق `base` | وحّدهما |
