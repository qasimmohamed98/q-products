/**
 * Static page copy (About / Contact / Legal / general FAQs) that isn't tied
 * to a single product. Kept as data — same pattern as products.json — so
 * pages stay pure templates over content, matching the rest of the site.
 * Legal text is a starting draft only; replace with counsel-reviewed text
 * before treating it as binding.
 */
export const aboutContent = {
  ar: {
    lead: 'Q Products استوديو صغير يبني أدوات وتطبيقات رقمية مركّزة — كل منتج يحل مشكلة واحدة بعناية بدل أن يحاول فعل كل شيء.',
    body: [
      'بدأنا Q Products بفكرة بسيطة: أغلب التطبيقات اليوم مثقلة بميزات لا يحتاجها أحد. نفضّل بناء أدوات صغيرة سريعة تعمل بدون اتصال، تحترم خصوصية بياناتك، وتُحدَّث باستمرار بدل أن تُهجر بعد الإطلاق.',
      'كل منتج في الفهرس مبني ومُصان من نفس الفريق الصغير، وهذا ما يسمح لنا بالحفاظ على جودة ثابتة عبر كل تطبيق بدل نشر عدد كبير من الأدوات المتوسطة.',
    ],
  },
  en: {
    lead: 'Q Products is a small studio building focused digital tools — each product solves one problem well instead of trying to do everything.',
    body: [
      "We started Q Products on a simple premise: most apps today are weighed down by features nobody asked for. We'd rather ship small, fast tools that work offline, respect your data, and keep getting updated instead of abandoned after launch.",
      'Every product in the catalog is built and maintained by the same small team, which is how we keep quality consistent across the lineup instead of shipping a large number of mediocre tools.',
    ],
  },
};

export const contactContent = {
  ar: {
    lead: 'لأي استفسار حول أي منتج، أو اقتراح ميزة، أو مشكلة تقنية — راسلنا مباشرة.',
    email: 'support@q-products.example.com',
    responseTime: 'نرد عادة خلال يومي عمل.',
  },
  en: {
    lead: 'For product questions, feature suggestions, or technical issues — reach us directly.',
    email: 'support@q-products.example.com',
    responseTime: 'We usually reply within 2 business days.',
  },
};

export const siteFaqs = [
  {
    q: { ar: 'هل منتجات Q مجانية؟', en: 'Are Q products free?' },
    a: {
      ar: 'أغلب المنتجات مجانية للاستخدام الأساسي، مع تفاصيل أي ميزات إضافية مذكورة في صفحة كل منتج.',
      en: 'Most products are free for core use, with any add-on details listed on each product’s own page.',
    },
  },
  {
    q: { ar: 'كيف أثبّت أحد التطبيقات؟', en: 'How do I install a product?' },
    a: {
      ar: 'كل صفحة منتج تحتوي روابط تحميل مباشرة لكل نظام تشغيل مدعوم، وبعض المنتجات تعمل أيضاً كتطبيق ويب يمكن تثبيته مباشرة من المتصفح.',
      en: 'Every product page has direct download links per supported platform, and some products also run as an installable web app straight from the browser.',
    },
  },
  {
    q: { ar: 'هل بياناتي آمنة عند استخدام منتجاتكم؟', en: 'Is my data safe when using your products?' },
    a: {
      ar: 'الخصوصية قرار تصميم أساسي لدينا — أغلب المعالجة تتم محلياً على جهازك، وأي مزامنة اختيارية مشفّرة من طرف إلى طرف.',
      en: 'Privacy is a core design decision for us — most processing happens locally on your device, and any optional sync is end-to-end encrypted.',
    },
  },
  {
    q: { ar: 'كيف أُبلّغ عن مشكلة أو أطلب ميزة جديدة؟', en: 'How do I report a bug or request a feature?' },
    a: {
      ar: 'راسلنا عبر صفحة التواصل، أو افتح Issue على مستودع GitHub الخاص بالمنتج إن كان متاحاً.',
      en: 'Reach us via the Contact page, or open an Issue on the product’s GitHub repo if one is available.',
    },
  },
];

export const legalContent = {
  privacy: {
    ar: {
      title: 'سياسة الخصوصية',
      updated: '2026-01-01',
      draftNotice: 'هذه مسودة أولية — يجب مراجعتها قانونياً قبل اعتمادها كنص رسمي.',
      sections: [
        {
          heading: 'البيانات التي نجمعها',
          body: 'المنتجات مصممة للعمل محلياً أولاً؛ لا نجمع بيانات استخدام شخصية إلا عند تفعيلك صراحة لميزة مزامنة اختيارية.',
        },
        {
          heading: 'كيف نستخدم البيانات',
          body: 'أي بيانات مزامنة تُستخدم فقط لتوفير الخدمة عبر أجهزتك، ولا تُشارك مع أطراف ثالثة لأغراض إعلانية.',
        },
        {
          heading: 'حقوقك',
          body: 'يمكنك طلب حذف بياناتك المخزَّنة في أي وقت عبر صفحة التواصل.',
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      updated: '2026-01-01',
      draftNotice: 'This is an initial draft — have it reviewed by counsel before treating it as final.',
      sections: [
        {
          heading: 'Data we collect',
          body: 'Products are designed local-first; we don’t collect personal usage data unless you explicitly enable an optional sync feature.',
        },
        {
          heading: 'How we use data',
          body: 'Any synced data is used solely to provide the service across your devices and is never shared with third parties for advertising.',
        },
        {
          heading: 'Your rights',
          body: 'You can request deletion of any data we store for you at any time via the Contact page.',
        },
      ],
    },
  },
  terms: {
    ar: {
      title: 'شروط الاستخدام',
      updated: '2026-01-01',
      draftNotice: 'هذه مسودة أولية — يجب مراجعتها قانونياً قبل اعتمادها كنص رسمي.',
      sections: [
        {
          heading: 'قبول الشروط',
          body: 'استخدامك لأي منتج من منتجات Q يعني موافقتك على هذه الشروط.',
        },
        {
          heading: 'الاستخدام المسموح',
          body: 'المنتجات مرخّصة للاستخدام الشخصي أو التجاري وفق الشروط المذكورة في صفحة كل منتج على حدة.',
        },
        {
          heading: 'إخلاء المسؤولية',
          body: 'المنتجات تُقدَّم "كما هي" دون أي ضمانات صريحة أو ضمنية.',
        },
      ],
    },
    en: {
      title: 'Terms of Service',
      updated: '2026-01-01',
      draftNotice: 'This is an initial draft — have it reviewed by counsel before treating it as final.',
      sections: [
        {
          heading: 'Acceptance of terms',
          body: 'Using any Q product means you agree to these terms.',
        },
        {
          heading: 'Permitted use',
          body: 'Products are licensed for personal or commercial use per the terms noted on each product’s own page.',
        },
        {
          heading: 'Disclaimer',
          body: 'Products are provided "as is" without warranties of any kind, express or implied.',
        },
      ],
    },
  },
};
