# Q Products

منصة عرض منتجات رقمية — PWA كاملة، مبنية بـ Vite + Vanilla JS بدون أي مكتبة واجهة ثقيلة.

## التشغيل

```bash
npm install
npm run dev       # تطوير
npm run build     # بناء إنتاجي كامل: sitemap.xml + vite build + prerender لكل صفحة
npm run preview   # معاينة البناء الإنتاجي
npm test          # اختبارات الوحدات (node --test، بدون مكتبة اختبار خارجية)
```

لتوليد الأيقونات وصور المنتجات التجريبية من جديد (مطلوب مرة واحدة فقط، أو عند تغيير الشعار):

```bash
npm run generate:icons
npm run generate:media
```

## البنية

```
src/
  core/        # i18n, theme, notifications, router, search, filters, seo, pwa
  data/        # config.js, constants.js, products.json, lang/{ar,en}.json
  services/    # productService.js — الحد الفاصل الوحيد مع مصدر البيانات
  components/  # عناصر واجهة قابلة لإعادة الاستخدام
  pages/       # home, product, notFound
  styles/      # base, themes (light/dark), animations, rtl
public/
  manifest.webmanifest, sw.js, icons/, splash/, products/, _redirects
scripts/       # مولّدات وقت البناء (أيقونات، صور تجريبية، sitemap، prerender)
tests/         # اختبارات وحدات لدوال core/ النقية (node --test)
```

## القرارات المعمارية

- **Data Layer مستقلة**: كل الصفحات والمكونات تتحدث مع `src/services/productService.js` فقط،
  وليس مع `products.json` مباشرة. لربط Firebase/Supabase/PocketBase/API خاص لاحقاً، يكفي
  إعادة كتابة هذا الملف فقط دون لمس أي صفحة أو مكوّن.
- **بدون مكتبات ثقيلة في المتصفح**: التوجيه (History API)، الترجمة، الثيمات، الإشعارات،
  Service Worker — كلها مكتوبة يدوياً بدون Workbox/React/إلخ، للحفاظ على حجم الحزمة صغيراً
  جداً (أكبر chunk بعد الضغط ~8 كيلوبايت). Playwright موجود فقط كأداة بناء (prerendering)
  ولا يُشحن للمتصفح إطلاقاً.
- **PWA بدون Workbox**: `public/sw.js` يطبّق network-first للتنقلات، cache-first للأصول
  الثابتة، وstale-while-revalidate لملفات JSON — استراتيجية واضحة وقابلة للتعديل يدوياً.
- **الأيقونات ومقاطع splash iOS**: مولّدة برمجياً (`scripts/generate-icons.js`) عبر مُرمِّز
  PNG مكتوب يدوياً بدون أي مكتبة رسم — غيّر الألوان في نفس الملف لإعادة التوليد بهوية جديدة.
- **قابلية التوسع لآلاف المنتجات**: البحث والفلترة يعملان بالكامل من جهة العميل على مصفوفة
  JSON واحدة؛ عند الوصول لعدة آلاف من المنتجات، الخطوة التالية الطبيعية هي نقل
  `productService.js` لاستدعاء API حقيقي بترقيم صفحات (pagination) دون تغيير أي شيء آخر.

## SEO: روابط حقيقية + Prerendering

التوجيه يستخدم History API (`/product/q-notes`, وليس `/#/product/q-notes`). عند `npm run build`،
تُشغَّل `scripts/prerender.js` بعد `vite build`: تفتح كل مسار (الرئيسية + كل منتج) في متصفح
headless، وتحفظ الـ HTML الناتج — الذي يحتوي فعلياً على المحتوى وmeta tags/JSON-LD التي يحقنها
`core/seo.js` — كملف `dist/product/<slug>/index.html` ثابت. النتيجة: أي عنكبوت بحث، حتى من
لا يُنفّذ JavaScript، يرى محتوى حقيقياً وروابط صحيحة مباشرة، بينما يستمر نفس الحزمة في التحميل
والتحكم بالتفاعل بعد ذلك.

لأن كل منتج معروف يُصدَّر كملف ثابت فعلي، لا حاجة لإعادة توجيه خادم على معظم الاستضافات الثابتة؛
`public/_redirects` (Netlify) و`vercel.json` (Vercel) موجودان فقط كشبكة أمان لأي مسار مستقبلي لم
يُصدَّر بعد.

## نتائج Lighthouse (مُتحقَّق منها فعلياً)

تم تشغيل Lighthouse (desktop preset) فعلياً على الصفحة الرئيسية وصفحة منتج بعد البناء:

| الفئة | النتيجة |
|---|---|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

أهم الإصلاحات التي أوصلت الأرقام لهذا المستوى: ألوان badges/أزرار كانت تعتمد على شفافية تختلط
مع خلفية الثيم (تفشل في الوضع الداكن)، فتم استبدالها بأزواج ألوان صلبة محسوبة التباين؛ وصور
المعرض كانت تسبب Cumulative Layout Shift في الفوتر لعدم وجود width/height صريحين على `<img>`.

## اختبارات

`npm test` يشغّل اختبارات وحدات لدوال `core/filters.js` و`core/search.js` و`utils/helpers.js`
عبر `node --test` المدمج في Node.js (بدون Jest/Vitest أو أي إضافة خارجية).
