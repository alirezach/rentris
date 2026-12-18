/*
 * دادهٔ بازی — نسخهٔ ایران
 * ایده و فرم بازی برگرفته از Debtris اثر دیوید مک‌کندلس / Information is Beautiful:
 *   https://informationisbeautiful.net/visualizations/debtris/
 * نرخ تبدیل دلار هر رکورد، نرخ «همان روزِ خبر» است و از مخزن usd2Rials-tracker گرفته شده:
 *   https://github.com/alirezach/usd2Rials-tracker  (آرشیو روزانهٔ دلار، 1360 تا امروز)
 *
 * ── برای به‌روزرسانی داده‌ها فقط همین فایل را ویرایش کن؛ بقیه خودکار است ──
 * ۱) برای هر پرونده یا رقم، فقط amount (همت)، usdRate (نرخ دلار روزِ خبر، به ریال)،
 *    date (تاریخ خبر به شکل 1405/07/07) و source (نام و نشانی منبع) را عوض کن یا یک
 *    شیء تازه به items اضافه کن. نیازی به نوشتن دستی usd نیست:
 *    معادل دلاری خودکار از «amount × ۱۰۰۰۰ ÷ usdRate» (میلیارد دلار) حساب می‌شود.
 *    اگر رقم دلاری در خود خبر اعلام شده، usd را بنویس و usdNative: true بگذار.
 * ۲) «جمع کل پرونده‌های فساد» را دستی وارد نکن؛ بازی آن را خودکار از جمع همهٔ ردیف‌های
 *    دستهٔ corruption (به‌جز خود ردیف جمع) می‌سازد. اگر پرونده‌ای اضافه یا کم شود، جمع،
 *    معادل دلاری، تعداد خانه‌ها، شکل و مرحلهٔ بلوک‌ها خودکار دوباره حساب می‌شوند.
 * ۳) شناسهٔ تکراری یا خالی هم خودکار اصلاح می‌شود؛ مبلغ یا نرخ نامعتبر با پیام فارسی
 *    جلوی بارگذاری را می‌گیرد تا عدد غلط وارد بازی نشود.
 * ۴) آستانه‌های مرحله (tiers و tiersUsd) اختیاری‌اند؛ اگر نباشند از خود داده‌ها ساخته می‌شوند.
 *
 * راهنمای فیلدهای هر بلوک:
 *   amount      : مبلغ به همت (هزار میلیارد تومان)
 *   date        : تاریخ خبر یا پایان سالِ رقم، شمسی و به شکل YYYY/MM/DD
 *   usdRate     : نرخ دلار در روزِ انتشار خبر، به ریال (از مخزن بالا)
 *   usd         : فقط وقتی usdNative: true است؛ معادل دلاری اعلام‌شده در خبر (میلیارد دلار)
 *   usdNative   : اگر true باشد، usd از خبر برداشته می‌شود نه از تقسیم بر usdRate
 *   source      : { name, url } نام و نشانی منبع همان رقم؛ در بازی نمایش داده می‌شود
 *   cellValue   : هر خانهٔ زمین در حالت تومان ≈ ۱۰ همت
 *   cellValueUsd: هر خانهٔ زمین در حالت دلار ≈ ۰٫۱۵ میلیارد دلار (۱۵۰ میلیون دلار)
 */
window.RENTRIS_DATA = {
  meta: {
    title: "Rentris",
    originalTitle: "Debtris",
    subtitle: "تتریسِ داده‌های رانت و فساد در ایران",
    repoBio: "An interactive Tetris game built on Iran's rent & corruption data",
    author: {
      name: "Alireza Chamanzar",
      github: "alirezach",
      url: "https://github.com/alirezach"
    },
    repo: {
      name: "rentris",
      url: "https://github.com/alirezach/rentris"
    },
    unit: "همت (هزار میلیارد تومان)",
    unitUsd: "میلیارد دلار",
    updated: "2026-12-18",
    updatedFa: "آذر ۱۴۰۵",
    cellValue: 10,
    tiers: [50, 150, 350, 700],
    cellValueUsd: 0.15,
    tiersUsd: [1, 4, 12, 45],
    coverUrl: "https://informationisbeautiful.net/visualizations/debtris/",
    fxRepo: {
      name: "usd2Rials-tracker (آرشیو نرخ دلار)",
      author: "alirezach",
      url: "https://github.com/alirezach/usd2Rials-tracker"
    },
    sources: [
      { name: "ویکی‌پدیا — فسادهای مالی جمهوری اسلامی ایران (فهرست کامل)", url: "https://fa.wikipedia.org/wiki/%D9%81%D8%B3%D8%A7%D8%AF%D9%87%D8%A7%DB%8C_%D9%85%D8%A7%D9%84%DB%8C_%D8%AC%D9%85%D9%87%D9%88%D8%B1%DB%8C_%D8%A7%D8%B3%D9%84%D8%A7%D9%85%DB%8C_%D8%A7%DB%8C%D8%B1%D8%A7%D9%86" },
      { name: "ویکی‌پدیا — اختلاس‌های مالی در ایران", url: "https://fa.wikipedia.org/wiki/%D8%A7%D8%AE%D8%AA%D9%84%D8%A7%D8%B3%E2%80%8C%D9%87%D8%A7%DB%8C_%D9%85%D8%A7%D9%84%DB%8C_%D8%AF%D8%B1_%D8%A7%DB%8C%D8%B1%D8%A7%D9%86" },
      { name: "ویکی‌پدیا — رده:مجرم‌یان اقتصادی", url: "https://fa.wikipedia.org/wiki/%D8%B1%D8%AF%D9%87:%D9%85%D8%AC%D8%B1%D9%85%D8%A7%D9%86_%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF%DB%8C" },
      { name: "ویکی‌پدیا — رده:رسوایی‌ها در ایران", url: "https://fa.wikipedia.org/wiki/%D8%B1%D8%AF%D9%87:%D8%B1%D8%B3%D9%88%D8%A7%DB%8C%DB%8C%E2%80%8C%D9%87%D8%A7_%D8%AF%D8%B1_%D8%A7%DB%8C%D8%B1%D8%A7%D9%86" },
      { name: "ویکی‌پدیا — رده:متهمان به اختلاس در ایران", url: "https://fa.wikipedia.org/wiki/%D8%B1%D8%AF%D9%87:%D9%85%D8%AA%D9%87%D9%85%D8%A7%D9%86_%D8%A8%D9%87_%D8%A7%D8%AE%D8%AA%D9%84%D8%A7%D8%B3_%D8%AF%D8%B1_%D8%A7%DB%8C%D8%B1%D8%A7%D9%86" },
      { name: "ایلنا — اختلاس تراستی‌ها و بدهی دولت به تأمین اجتماعی (مهر ۱۴۰۵)", url: "https://www.ilna.ir/%D8%A8%D8%AE%D8%B4-%DA%A9%D8%A7%D8%B1%DA%AF%D8%B1%DB%8C-9/1845239-%D8%A7%D8%AE%D8%AA%D9%84%D8%A7%D8%B3-%D8%AA%D8%B1%D8%A7%D8%B3%D8%AA%DB%8C-%D9%87%D8%A7-%D8%A8%DB%8C%D8%B4-%D8%A7%D8%B2-%D8%A8%D8%B1%D8%A7%D8%A8%D8%B1-%DA%A9%D9%84-%D8%A8%D8%AF%D9%87%DB%8C-%D8%AF%D9%88%D9%84%D8%AA-%D8%A8%D9%87-%D8%AA%D8%A7%D9%85%DB%8C%D9%86-%D8%A7%D8%AC%D8%AA%D9%85%D8%A7%D8%B9%DB%8C-%D8%B3%D8%AA-%D8%A8%D8%A7%D8%B2%D9%86%D8%B4%D8%B3%D8%AA%DA%AF%D8%A7%D9%86-%D8%A8%DB%8C-%D9%BE%D9%88%D9%84%DB%8C-%D8%B1%D8%A7-%D9%86%D9%85%DB%8C-%D9%BE%D8%B0%DB%8C%D8%B1%D9%86%D8%AF" },
      { name: "روزیتو — افشاگری یاشار سلطانی دربارهٔ واگذاری نفت به تراستی‌ها (شهریور ۱۴۰۵)", url: "https://rooziato.com/2026800791/yashar-soltani-oil-trustees-shamkhani-razavi/" },
      { name: "ایران‌وایر — از شمخانی تا واسطهٔ چینی؛ افشاگری یاشار سلطانی از بدهی‌های میلیاردی نفت", url: "https://iranwire.com/fa/news-1/159196-%D8%A7%D8%B2-%D8%B4%D9%85%D8%AE%D8%A7%D9%86%DB%8C-%D8%AA%D8%A7-%D9%88%D8%A7%D8%B3%D8%B7%D9%87-%DA%86%DB%8C%D9%86%DB%8C-%D8%A7%D9%81%D8%B4%D8%A7%DA%AF%D8%B1%DB%8C-%DB%8C%D8%A7%D8%B4%D8%A7%D8%B1-%D8%B3%D9%84%D8%B7%D8%A7%D9%86%DB%8C-%D8%A7%D8%B2-%D8%A8%D8%AF%D9%87%DB%8C%D9%87%D8%A7%DB%8C-%D9%85%DB%8C%D9%84%DB%8C%D8%A7%D8%B1%D8%AF%DB%8C-%D9%86%D9%81%D8%AA/" },
      { name: "متن لایحهٔ بودجهٔ ۱۴۰۴ کل کشور — شناسنامه", url: "https://shenasname.ir/b1404/65150-%d9%84%d8%a7%db%8c%d8%ad%d9%87-%d8%a8%d9%88%d8%af%d8%ac%d9%87-%d8%b3%d8%a7%d9%84-%db%b1%db%b4%db%b0%db%b4-%da%a9%d9%84-%da%a9%d8%b4%d9%88%d8%b1" },
      { name: "مرکز پژوهش‌های مجلس — بودجهٔ آموزش ۱۴۰۴ (۶۷۴ همت)", url: "https://report.mrc.ir/article_10649.html" },
      { name: "مرکز پژوهش‌های مجلس — بودجهٔ سلامت ۱۴۰۴ (۷۳۷ همت)", url: "https://report.mrc.ir/article_10771.html" },
      { name: "خبر دانشجو — صادرات نفت ۱۴۰۳ برابر ۵۳ میلیارد دلار", url: "https://snn.ir/fa/news/1262952/" },
      { name: "اقتصاد معاصر — پیش‌بینی صادرات نفتی ۱۴۰۴ (۶۰ میلیارد دلار)", url: "https://eghtesademoaser.ir/fa/news/37164/" },
      { name: "یورونیوز فارسی — مرور ۲۵ پروندهٔ بزرگ فساد", url: "https://parsi.euronews.com/2026/08/31/bribery-money-laundering-25-major-corruption-cases-in-the-islamic-republic-of-iran" },
      { name: "ایران‌وایر — دلارهای بی‌زبان (ارز ۴۲۰۰ تومانی ۱۳۹۷)", url: "https://iranwire.com" },
      { name: "قوس‌آنلاین — مقایسهٔ بودجهٔ سال ۱۴۰۴ و ۱۴۰۳", url: "https://qudsonline.ir/news/1052150/" }
    ],
    font: {
      name: "وزیرکد",
      originalName: "Vazir Code",
      author: "صابر راستی‌کردار",
      url: "https://rastikerdar.github.io/vazir-code-font/"
    },
    note: "مبلغ‌ها به همت (هزار میلیارد تومان) است. سهم آموزش و سلامت و یارانه از لایحهٔ ۱۴۰۴، فروش نفت از گزارش صادرات ۱۴۰۳، بدهی دولت به تأمین اجتماعی از گزارش ایلنا (مهر ۱۴۰۵) و ارقام پرونده‌های فساد از فهرست ویکی‌پدیا، صفحه‌های پرونده‌ها و گزارش‌های رسانه‌ای گرفته شده است؛ برخی ارقام ادعا یا اتهام است و حکم قطعی نیست و در توضیح همان بلوک آمده. «جمع کل فسادها» فقط جمع خودکار پرونده‌های دستهٔ فساد مالی همین فهرست است، نه رقم کامل فساد در ایران. معادل دلاری هر رکورد خودکار با نرخ دلار همان روزِ خبر (از مخزن usd2Rials-tracker) محاسبه می‌شود و در حالت دلار، شکل و اندازهٔ بلوک‌ها از نو با همان معادل ساخته می‌شود."
  },
  categories: {
    public: { label: "آموزش و سلامت", color: "#B45CFF" },
    subsidy: { label: "یارانه و حمایت", color: "#3DFF7A" },
    oil: { label: "نفت", color: "#2EC8FF" },
    debt: { label: "بدهی دولت", color: "#2DD4BF" },
    corruption: { label: "فساد مالی", color: "#FF3B30" }
  },
  items: [
    {
      id: "education-budget-1404",
      amount: 674,
      label: "سهم آموزش‌وپرورش از بودجهٔ ۱۴۰۴",
      sublabel: "کل امور آموزش؛ رشد ۵۳٫۹٪ نسبت به ۱۴۰۳",
      category: "public",
      date: "1403/08/01",
      usdRate: 654975,
      source: { name: "مرکز پژوهش‌های مجلس — بودجهٔ آموزش ۱۴۰۴", url: "https://report.mrc.ir/article_10649.html" }
    },
    {
      id: "health-budget-1404",
      amount: 737,
      label: "سهم حوزهٔ سلامت از بودجهٔ ۱۴۰۴",
      sublabel: "وزارت بهداشت و دانشگاه‌های علوم پزشکی",
      category: "public",
      date: "1403/08/01",
      usdRate: 654975,
      source: { name: "مرکز پژوهش‌های مجلس — بودجهٔ سلامت ۱۴۰۴", url: "https://report.mrc.ir/article_10771.html" }
    },
    {
      id: "cash-subsidy-1404",
      amount: 324,
      label: "یارانهٔ نقدی در لایحهٔ ۱۴۰۴",
      sublabel: "بزرگ‌ترین برنامهٔ حمایتی",
      category: "subsidy",
      date: "1403/08/01",
      usdRate: 654975,
      source: { name: "متن لایحهٔ بودجهٔ ۱۴۰۴ کل کشور — شناسنامه", url: "https://shenasname.ir/b1404/65150-%d9%84%d8%a7%db%8c%d8%ad%d9%87-%d8%a8%d9%88%d8%af%d8%ac%d9%87-%d8%b3%d8%a7%d9%84-%db%b1%db%b4%db%b0%db%b4-%da%a9%d9%84-%da%a9%d8%b4%d9%88%d8%b1" }
    },
    {
      id: "oil-exports-1403",
      amount: 4393,
      label: "فروش نفت ایران در سال ۱۴۰۳",
      sublabel: "۵۳ میلیارد دلار؛ بیشترین در یک دهه",
      category: "oil",
      date: "1404/02/27",
      usdRate: 828800,
      usd: 53,
      usdNative: true,
      source: { name: "خبر دانشجو — صادرات نفت ۱۴۰۳ برابر ۵۳ میلیارد دلار", url: "https://snn.ir/fa/news/1262952/" }
    },
    {
      id: "debsh-tea",
      amount: 140,
      label: "فساد چای دبش",
      sublabel: "واردات چای در ۱۴۰۰–۱۴۰۱ با ارز ترجیحی؛ افشا آذر ۱۴۰۲",
      category: "corruption",
      date: "1402/09/11",
      usdRate: 504655,
      source: { name: "ویکی‌پدیا — فساد مالی چای دبش", url: "https://fa.wikipedia.org/wiki/فساد_مالی_چای_دبش" }
    },
    {
      id: "farahi-case",
      amount: 34,
      label: "پروندهٔ فرهی؛ اختلاس بانک آینده",
      sublabel: "۳۴ همت؛ دی ۱۴۰۳",
      category: "corruption",
      date: "1403/10/15",
      usdRate: 796000,
      source: { name: "یورونیوز فارسی — مرور ۲۵ پروندهٔ بزرگ فساد", url: "https://parsi.euronews.com/2026/08/31/bribery-money-laundering-25-major-corruption-cases-in-the-islamic-republic-of-iran" }
    },
    {
      id: "korooz-case",
      amount: 35,
      label: "پروندهٔ فساد کروز",
      sublabel: "واردات قطعات خودرو با ارز ترجیحی، ۱۴۰۲",
      category: "corruption",
      date: "1402/02/20",
      usdRate: 530450,
      source: { name: "یورونیوز فارسی — مرور ۲۵ پروندهٔ بزرگ فساد", url: "https://parsi.euronews.com/2026/08/31/bribery-money-laundering-25-major-corruption-cases-in-the-islamic-republic-of-iran" }
    },
    {
      id: "subsidized-fx-1397",
      amount: 20,
      label: "رانت ارز ۴۲۰۰ تومانی (۱۳۹۷)",
      sublabel: "۴٫۸۲ میلیارد دلار ارز دولتی؛ ۲۰ همت به نرخ رسمی",
      category: "corruption",
      date: "1397/12/20",
      usdRate: 128740,
      usd: 4.82,
      usdNative: true,
      source: { name: "ایران‌وایر — دلارهای بی‌زبان", url: "https://iranwire.com" }
    },
    {
      id: "sultan-sekke-case",
      amount: 10,
      label: "پروندهٔ سلطان سکه (وحید مظلومین)",
      sublabel: "اخلال در بازار سکه و ارز؛ آبان ۱۳۹۷",
      category: "corruption",
      date: "1397/08/01",
      usdRate: 140695,
      source: { name: "ویکی‌پدیا — وحید مظلومین", url: "https://fa.wikipedia.org/wiki/وحید_مظلومین" }
    },
    {
      id: "oilseeds-case",
      amount: 9.2,
      label: "پروندهٔ دانه‌های روغنی (۹۲ هزار میلیارد ریال)",
      sublabel: "واردات با ارز ترجیحی؛ شهریور ۱۴۰۰",
      category: "corruption",
      date: "1400/06/15",
      usdRate: 272380,
      source: { name: "یورونیوز فارسی — مرور ۲۵ پروندهٔ بزرگ فساد", url: "https://parsi.euronews.com/2026/08/31/bribery-money-laundering-25-major-corruption-cases-in-the-islamic-republic-of-iran" }
    },
    {
      id: "amirkhosravi-case",
      amount: 3,
      label: "اختلاس ۳ هزار میلیارد تومانی (امیرخسروی)",
      sublabel: "بزرگ‌ترین اختلاس بانکی دههٔ ۹۰؛ شهریور ۱۳۹۰",
      category: "corruption",
      date: "1390/06/15",
      usdRate: 12400,
      source: { name: "ویکی‌پدیا — اختلاس ۳ هزار میلیارد تومانی", url: "https://fa.wikipedia.org/wiki/اختلاس_۳_هزار_میلیارد_تومانی" }
    },
    {
      id: "zanjani-case",
      amount: 13,
      label: "بدهی و اختلاس ارزی بابک زنجانی",
      sublabel: "۱۳ هزار میلیارد تومان و بیش از ۲٫۵ میلیارد یورو؛ ۱۳۹۲",
      category: "corruption",
      date: "1392/07/07",
      usdRate: 30450,
      source: { name: "ویکی‌پدیا — بابک زنجانی", url: "https://fa.wikipedia.org/wiki/بابک_زنجانی" }
    },
    {
      id: "karbaschi-case",
      amount: 0.005,
      label: "پروندهٔ محاکمهٔ غلامحسین کرباسچی",
      sublabel: "اختلاس و ارتشا؛ ۵ میلیارد تومان، ۱۳۷۷",
      category: "corruption",
      date: "1377/03/02",
      usdRate: 5609.8,
      source: { name: "ویکی‌پدیا — غلامحسین کرباسچی", url: "https://fa.wikipedia.org/wiki/غلامحسین_کرباسچی" }
    },
    {
      id: "jazaeri-case",
      amount: 0.005,
      label: "پروندهٔ شهرام جزایری",
      sublabel: "اختلاس و کلاهبرداری؛ ۱۳۸۱",
      category: "corruption",
      date: "1381/08/07",
      usdRate: 8013.3,
      source: { name: "ویکی‌پدیا — شهرام جزایری", url: "https://fa.wikipedia.org/wiki/شهرام_جزایری" }
    },
    {
      id: "fadel-khodadad-case",
      amount: 0.123,
      label: "اختلاس ۱۲۳ میلیارد تومانی فاضل خداداد و مرتضی رفیق‌دوست",
      sublabel: "بانک صادرات؛ حکم حبس ابد رفیق‌دوست؛ ۱۳۷۴",
      category: "corruption",
      date: "1374/11/09",
      usdRate: 4064,
      source: { name: "ویکی‌پدیا — اختلاس ۱۲۳ میلیارد تومانی", url: "https://fa.wikipedia.org/wiki/اختلاس_۱۲۳_میلیارد_تومانی" }
    },
    {
      id: "emlak-nojumi-case",
      amount: 2.2,
      label: "واگذاری املاک نجومی شهرداری تهران",
      sublabel: "۲٬۲۰۰ میلیارد تومان زیر قیمت؛ شهریور ۱۳۹۵",
      category: "corruption",
      date: "1395/06/07",
      usdRate: 35515,
      source: { name: "ویکی‌پدیا — جنجال املاک نجومی", url: "https://fa.wikipedia.org/wiki/جنجال_املاک_نجومی" }
    },
    {
      id: "teachers-fund-case",
      amount: 8,
      label: "اختلاس صندوق ذخیرهٔ فرهنگیان",
      sublabel: "۸٬۰۰۰ میلیارد تومان؛ بانک سرمایه؛ ۱۳۹۴",
      category: "corruption",
      date: "1394/10/15",
      usdRate: 35445,
      source: { name: "ویکی‌پدیا — فساد هشت هزار میلیاردی", url: "https://fa.wikipedia.org/wiki/فساد_هشت_هزار_میلیاردی" }
    },
    {
      id: "beimeh-rahimi-case",
      amount: 0.00385,
      label: "محکومیت محمدرضا رحیمی در پروندهٔ بیمه ایران",
      sublabel: "رد مال ۲٫۸۵ میلیارد تومان + ۱ میلیارد جزای نقدی؛ دی ۱۳۹۳",
      category: "corruption",
      date: "1393/10/24",
      usdRate: 34540,
      source: { name: "ویکی‌پدیا — اختلاس در بیمه ایران", url: "https://fa.wikipedia.org/wiki/اختلاس_در_بیمه_ایران" }
    },
    {
      id: "petrochem-case",
      amount: 96.93,
      label: "پروندهٔ فساد پتروشیمی (مرجان شیخ‌الاسلامی)",
      sublabel: "اتهام ۶٫۶۵۶ میلیارد یورو ≈ ۷٫۵۹ میلیارد دلار؛ آذر ۱۳۹۷",
      category: "corruption",
      date: "1397/09/01",
      usdRate: 127710,
      usd: 7.59,
      usdNative: true,
      source: { name: "ویکی‌پدیا — پروندهٔ فساد در پتروشیمی", url: "https://fa.wikipedia.org/wiki/پرونده_فساد_در_پتروشیمی" }
    },
    {
      id: "steel-mobarakeh-case",
      amount: 92,
      label: "فساد ۹۲ هزار میلیارد تومانی فولاد مبارکه",
      sublabel: "بزرگ‌ترین رقم گزارش‌شده در فهرست؛ ۱۴۰۰",
      category: "corruption",
      date: "1400/06/15",
      usdRate: 272380,
      source: { name: "ویکی‌پدیا — فسادهای مالی جمهوری اسلامی ایران", url: "https://fa.wikipedia.org/wiki/فسادهای_مالی_جمهوری_اسلامی_ایران" }
    },
    {
      id: "yas-holding-case",
      amount: 13,
      label: "پروندهٔ هلدینگ یاس (قراردادهای شهرداری تهران)",
      sublabel: "۱۳ هزار میلیارد تومان؛ بازداشت مدیران، آبان ۱۳۹۶",
      category: "corruption",
      date: "1396/08/15",
      usdRate: 40730,
      source: { name: "ویکی‌پدیا — هلدینگ یاس", url: "https://fa.wikipedia.org/wiki/هلدینگ_یاس" }
    },
    {
      id: "tehran-muni-20k-case",
      amount: 20,
      label: "گزارش ناپدید شدن ۲۰ هزار میلیارد تومان شهرداری تهران",
      sublabel: "گزارش تحقیق و تفحص شورای شهر؛ ۱۳۹۸",
      category: "corruption",
      date: "1398/02/15",
      usdRate: 148680,
      source: { name: "ویکی‌پدیا — فسادهای مالی جمهوری اسلامی ایران", url: "https://fa.wikipedia.org/wiki/فسادهای_مالی_جمهوری_اسلامی_ایران" }
    },
    {
      id: "shandiz-case",
      amount: 94,
      label: "پدیده شاندیز؛ اتهام اختلاس ۹۴ هزار میلیارد تومانی",
      sublabel: "محسن پهلوان؛ اتهام، نه حکم قطعی؛ آبان ۱۳۹۶",
      category: "corruption",
      date: "1396/08/15",
      usdRate: 40730,
      source: { name: "ویکی‌پدیا — فسادهای مالی جمهوری اسلامی ایران", url: "https://fa.wikipedia.org/wiki/فسادهای_مالی_جمهوری_اسلامی_ایران" }
    },
    {
      id: "sepiddastvar-case",
      amount: 9.463,
      label: "رانت ارزی سپید استوار آسیا از بانک مرکزی",
      sublabel: "۶۵۰ میلیون یورو ≈ ۷۴۱ میلیون دلار؛ آذر ۱۳۹۷",
      category: "corruption",
      date: "1397/09/01",
      usdRate: 127710,
      usd: 0.741,
      usdNative: true,
      source: { name: "ویکی‌پدیا — فسادهای مالی جمهوری اسلامی ایران", url: "https://fa.wikipedia.org/wiki/فسادهای_مالی_جمهوری_اسلامی_ایران" }
    },
    {
      id: "moghaddas-shamkhani-case",
      amount: 130,
      label: "ادعای اختلاس ۱۳۰ هزار میلیاردی موعود شمخانی",
      sublabel: "خبر بازداشت برادرزادهٔ علی شمخانی؛ دی ۱۴۰۳",
      category: "corruption",
      date: "1403/10/15",
      usdRate: 796000,
      source: { name: "ویکی‌پدیا — فسادهای مالی جمهوری اسلامی ایران", url: "https://fa.wikipedia.org/wiki/فسادهای_مالی_جمهوری_اسلامی_ایران" }
    },
    {
      id: "oil-trustees-discount",
      amount: 342.66,
      label: "سود ۴ تراستی نفتی از تخفیف ۸۰–۸۵ میلیون بشکه",
      sublabel: "ادعای یاشار سلطانی: ۱٫۵ میلیارد دلار سود؛ شهریور ۱۴۰۵",
      category: "corruption",
      date: "1405/06/28",
      usdRate: 2284400,
      usd: 1.5,
      usdNative: true,
      source: { name: "روزیتو — افشاگری یاشار سلطانی دربارهٔ تراستی‌های نفتی", url: "https://rooziato.com/2026800791/yashar-soltani-oil-trustees-shamkhani-razavi/" }
    },
    {
      id: "oil-trustees-11b",
      amount: 2766.94,
      label: "برآورد اختلاس تراستی‌های نفتی (رئیس سازمان بازرسی)",
      sublabel: "۱۱ میلیارد دلار؛ بیش از ۲ برابر بدهی دولت به تأمین اجتماعی؛ مهر ۱۴۰۵",
      category: "corruption",
      date: "1405/07/07",
      usdRate: 2515400,
      usd: 11,
      usdNative: true,
      source: { name: "ایلنا — اختلاس تراستی‌ها و بدهی دولت به تأمین اجتماعی", url: "https://www.ilna.ir/%D8%A8%D8%AE%D8%B4-%DA%A9%D8%A7%D8%B1%DA%AF%D8%B1%DB%8C-9/1845239-%D8%A7%D8%AE%D8%AA%D9%84%D8%A7%D8%B3-%D8%AA%D8%B1%D8%A7%D8%B3%D8%AA%DB%8C-%D9%87%D8%A7-%D8%A8%DB%8C%D8%B4-%D8%A7%D8%B2-%D8%A8%D8%B1%D8%A7%D8%A8%D8%B1-%DA%A9%D9%84-%D8%A8%D8%AF%D9%87%DB%8C-%D8%AF%D9%88%D9%84%D8%AA-%D8%A8%D9%87-%D8%AA%D8%A7%D9%85%DB%8C%D9%86-%D8%A7%D8%AC%D8%AA%D9%85%D8%A7%D8%B9%DB%8C-%D8%B3%D8%AA-%D8%A8%D8%A7%D8%B2%D9%86%D8%B4%D8%B3%D8%AA%DA%AF%D8%A7%D9%86-%D8%A8%DB%8C-%D9%BE%D9%88%D9%84%DB%8C-%D8%B1%D8%A7-%D9%86%D9%85%DB%8C-%D9%BE%D8%B0%DB%8C%D8%B1%D9%86%D8%AF" }
    },
    {
      id: "feridon-case",
      amount: 0.031,
      label: "رشوهٔ ۳۱ میلیارد تومانی حسین فریدون",
      sublabel: "حکم قطعی رد مال؛ مهر ۱۳۹۸",
      category: "corruption",
      date: "1398/07/09",
      usdRate: 114875,
      source: { name: "ویکی‌پدیا — حسین فریدون", url: "https://fa.wikipedia.org/wiki/حسین_فریدون" }
    },
    {
      id: "debt-social-security",
      amount: 1350,
      label: "بدهی تاریخی دولت به تأمین اجتماعی و بازنشستگان",
      sublabel: "۱۲۰۰ تا ۱۵۰۰ همت با سود و جریمه؛ بودجهٔ امسال فقط ۲۷۰ همت",
      category: "debt",
      date: "1405/07/07",
      usdRate: 2515400,
      source: { name: "ایلنا — اختلاس تراستی‌ها و بدهی دولت به تأمین اجتماعی", url: "https://www.ilna.ir/%D8%A8%D8%AE%D8%B4-%DA%A9%D8%A7%D8%B1%DA%AF%D8%B1%DB%8C-9/1845239-%D8%A7%D8%AE%D8%AA%D9%84%D8%A7%D8%B3-%D8%AA%D8%B1%D8%A7%D8%B3%D8%AA%DB%8C-%D9%87%D8%A7-%D8%A8%DB%8C%D8%B4-%D8%A7%D8%B2-%D8%A8%D8%B1%D8%A7%D8%A8%D8%B1-%DA%A9%D9%84-%D8%A8%D8%AF%D9%87%DB%8C-%D8%AF%D9%88%D9%84%D8%AA-%D8%A8%D9%87-%D8%AA%D8%A7%D9%85%DB%8C%D9%86-%D8%A7%D8%AC%D8%AA%D9%85%D8%A7%D8%B9%DB%8C-%D8%B3%D8%AA-%D8%A8%D8%A7%D8%B2%D9%86%D8%B4%D8%B3%D8%AA%DA%AF%D8%A7%D9%86-%D8%A8%DB%8C-%D9%BE%D9%88%D9%84%DB%8C-%D8%B1%D8%A7-%D9%86%D9%85%DB%8C-%D9%BE%D8%B0%DB%8C%D8%B1%D9%86%D8%AF" }
    }
  ]
};

/* معادل دلاری خودکار برای ردیف‌هایی که رقم دلاری در خبرشان اعلام نشده است. */
window.RENTRIS_DATA.items.forEach((item) => {
  if (item.usdNative && Number(item.usd) > 0) return;
  if (Number(item.usdRate) > 0) item.usd = Number(((item.amount * 10000) / item.usdRate).toFixed(6));
});
