/*
 * هستهٔ مشترک Rentris — آماده‌سازی داده و قالب‌بندی عدد
 * صفحهٔ بازی (game.js) و صفحهٔ داده‌ها (site.js) از همین‌جا استفاده می‌کنند.
 */
(() => {
  "use strict";

  const SHAPE_LIMITS = { maxW: 24, maxH: 50 };

  const faNum = (value, maximumFractionDigits = 0) => {
    try {
      return new Intl.NumberFormat("fa-IR", { maximumFractionDigits }).format(value);
    } catch (_) {
      return String(value);
    }
  };

  const fmtAmount = (amount) => faNum(amount, Math.abs(amount) < 1 ? 4 : Math.abs(amount % 1) > 0.001 ? 1 : 0);
  const faDigits = (value) => String(value ?? "").replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const fmtUsd = (usd) => faNum(usd, Math.abs(usd) < 1 ? 3 : 2);

  function shapeFor(n, maxW = SHAPE_LIMITS.maxW, maxH = SHAPE_LIMITS.maxH) {
    if (n <= 6 && n <= maxW) {
      const cells = [];
      for (let x = 0; x < n; x++) cells.push([x, 0]);
      return { w: n, h: 1, cells, notched: false };
    }

    const target = Math.max(1, Math.min(maxW, Math.round(Math.sqrt(n * 1.3))));
    const lo = Math.max(1, Math.floor(target * 0.75));
    const hi = Math.min(maxW, Math.ceil(target * 1.25));
    let best = 0;
    let bestD = Infinity;

    for (let c = lo; c <= hi; c++) {
      if (n % c === 0 && n / c <= maxH) {
        const d = Math.abs(c - target);
        if (d < bestD || (d === bestD && c > best)) {
          best = c;
          bestD = d;
        }
      }
    }

    if (best) {
      const h = n / best;
      const cells = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < best; x++) cells.push([x, y]);
      return { w: best, h, cells, notched: false };
    }

    const w = target;
    const full = Math.floor(n / w);
    const r = n % w;
    const h = full + (r ? 1 : 0);
    if (h > maxH) throw new Error(`شکل بلوک ${n} خانه‌ای در زمین جا نمی‌شود.`);
    const cells = [];
    let y0 = 0;
    if (r) {
      for (let x = 0; x < r; x++) cells.push([x, 0]);
      y0 = 1;
    }
    for (let y = y0; y < h; y++) for (let x = 0; x < w; x++) cells.push([x, y]);
    return { w, h, cells, notched: r > 0 };
  }

  function tierOf(amount, tiers = [100, 250, 500, 1000]) {
    if (amount <= tiers[0]) return 1;
    if (amount <= tiers[1]) return 2;
    if (amount <= tiers[2]) return 3;
    if (amount <= tiers[3]) return 4;
    return 5;
  }

  function applyCurrencyToItems(list, currency = "usd") {
    const usd = currency === "usd";
    list.forEach((item) => {
      item.n = usd ? item.nU : item.nH;
      item.shape = usd ? item.shapeU : item.shapeH;
      item.tier = usd ? item.tierU : item.tierH;
    });
  }

  const isPositiveNumber = (value) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0;
  };

  function autoId(text, fallback) {
    const slug = String(text || "").trim().toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");
    return slug || fallback;
  }

  function normalizeTiers(list, values) {
    if (Array.isArray(list) && list.length === 4 && list.every(isPositiveNumber)) return list.map(Number);
    const sorted = values.filter(isPositiveNumber).map(Number).sort((a, b) => a - b);
    if (!sorted.length) return [1, 2, 3, 4];
    const quantiles = [0.45, 0.62, 0.8, 0.92];
    const tiers = [];
    for (const q of quantiles) {
      const v = sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
      const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1));
      let t = Number((Math.ceil(v / mag) * mag).toFixed(6));
      if (tiers.length && t <= tiers[tiers.length - 1]) t = Number((tiers[tiers.length - 1] + mag).toFixed(6));
      tiers.push(t);
    }
    return tiers;
  }

  function normalizeSource(source) {
    if (source && typeof source === "object") {
      const url = String(source.url || "").trim();
      const name = String(source.name || "").trim();
      return { name: name || (url ? "منبع" : "منبع ثبت نشده"), url };
    }
    if (typeof source === "string" && source.trim()) return { name: "منبع", url: source.trim() };
    return { name: "منبع ثبت نشده", url: "" };
  }

  function prepareData(raw) {
    if (!raw || !raw.meta || !raw.categories || !Array.isArray(raw.items)) {
      throw new Error("فایل داده پیدا نشد یا ساختار آن معتبر نیست.");
    }
    const meta = raw.meta;
    if (!(meta.cellValue > 0)) throw new Error("مقدار هر خانهٔ زمین نامعتبر است.");
    if (!(meta.cellValueUsd > 0)) throw new Error("مقدار دلاری هر خانهٔ زمین نامعتبر است.");

    const seenIds = new Set();
    const baseItems = raw.items
      .filter((it) => it && !it.autoTotal && it.id !== "corruption-total")
      .map((it, index) => {
        const label = String(it.label || `بلوک ${index + 1}`);
        const baseId = String(it.id || autoId(label, `item-${index + 1}`));
        let id = baseId;
        let suffix = 2;
        while (seenIds.has(id)) id = `${baseId}-${suffix++}`;
        seenIds.add(id);

        const amount = Number(it.amount);
        if (!isPositiveNumber(amount)) throw new Error(`مبلغ بلوک «${label}» نامعتبر است.`);
        const category = it.category;
        if (!raw.categories[category]) throw new Error(`دستهٔ ناشناخته برای «${label}».`);

        const rate = Number(it.usdRate);
        const native = Number(it.usd);
        let usd;
        if (it.usdNative && isPositiveNumber(native)) usd = native;
        else if (isPositiveNumber(rate)) usd = (amount * 10000) / rate;
        else if (isPositiveNumber(native)) usd = native;
        else throw new Error(`نرخ دلار یا معادل دلاری «${label}» نامعتبر است؛ usdRate را در data.js وارد کن.`);

        return {
          ...it,
          id,
          label,
          amount,
          usd: Number(usd.toFixed(6)),
          date: it.date ? String(it.date) : "",
          source: normalizeSource(it.source),
          color: raw.categories[category].color,
          catLabel: raw.categories[category].label
        };
      });

    const corruptionCases = baseItems.filter((it) => it.category === "corruption");
    if (corruptionCases.length >= 2) {
      const amount = Number(corruptionCases.reduce((sum, it) => sum + it.amount, 0).toFixed(4));
      const usd = Number(corruptionCases.reduce((sum, it) => sum + it.usd, 0).toFixed(6));
      baseItems.push({
        id: "corruption-total",
        label: "جمع کل پرونده‌های فساد این فهرست",
        sublabel: `جمع خودکار ${faNum(corruptionCases.length)} پروندهٔ فساد مالی؛ دلار هر پرونده با نرخ روز خبر خودش`,
        category: "corruption",
        amount,
        usd,
        date: "",
        source: { name: "جمع خودکار ردیف‌های فساد مالی همین فهرست", url: "" },
        autoTotal: true,
        color: raw.categories.corruption.color,
        catLabel: raw.categories.corruption.label
      });
    }

    const tiers = normalizeTiers(meta.tiers, baseItems.map((it) => it.amount));
    const tiersUsd = normalizeTiers(meta.tiersUsd, baseItems.map((it) => it.usd));
    const items = baseItems.map((it) => {
      const nH = Math.max(1, Math.round(it.amount / meta.cellValue));
      const nU = Math.max(1, Math.round(it.usd / meta.cellValueUsd));
      const shapeH = shapeFor(nH);
      const shapeU = nU === nH ? shapeH : shapeFor(nU);
      return {
        ...it,
        nH,
        nU,
        shapeH,
        shapeU,
        tierH: tierOf(it.amount, tiers),
        tierU: tierOf(it.usd, tiersUsd),
        n: nH,
        shape: shapeH,
        tier: tierOf(it.amount, tiers)
      };
    });

    if (items.length < 12) throw new Error("تعداد بلوک‌های داده برای شروع بازی کم است.");
    applyCurrencyToItems(items, "usd");

    return {
      meta: { ...meta, tiers, tiersUsd },
      categories: raw.categories,
      items
    };
  }

  window.RentrisCore = {
    faNum,
    fmtAmount,
    fmtUsd,
    faDigits,
    applyCurrencyToItems,
    prepareData
  };
})();
