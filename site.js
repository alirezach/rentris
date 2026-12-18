/*
 * Rentris — منطق مشترک صفحهٔ خانه و صفحهٔ داده‌ها
 * داده را از data.js و آماده‌سازی/قالب‌بندی را از core.js می‌گیرد.
 */
(() => {
  "use strict";

  const raw = window.RENTRIS_DATA;
  const Core = window.RentrisCore;
  if (!Core) return;
  const { faNum, fmtAmount, fmtUsd, faDigits, prepareData } = Core;

  const CAT_ORDER = ["public", "subsidy", "oil", "debt", "corruption"];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const stats = { blocks: "—", cases: "—", categories: "—", "corruption-hmlt": "—", "corruption-usd": "—" };

  let prepared = null;
  let loadError = null;
  try {
    prepared = prepareData(raw);
    const items = prepared.items;
    const cases = items.filter((it) => it.category === "corruption" && !it.autoTotal);
    const total = items.find((it) => it.autoTotal);
    const corruptionHmlt = total ? total.amount : cases.reduce((sum, it) => sum + it.amount, 0);
    const corruptionUsd = total ? total.usd : cases.reduce((sum, it) => sum + it.usd, 0);
    stats.blocks = faNum(items.length);
    stats.cases = faNum(cases.length);
    stats.categories = faNum(CAT_ORDER.filter((id) => prepared.categories[id]).length);
    stats["corruption-hmlt"] = fmtAmount(corruptionHmlt);
    stats["corruption-usd"] = fmtUsd(corruptionUsd);
  } catch (error) {
    loadError = error;
  }

  document.querySelectorAll("[data-stat]").forEach((el) => {
    const key = el.getAttribute("data-stat");
    if (key && key in stats) el.textContent = stats[key];
  });

  const listEl = document.getElementById("sources-list");
  if (!listEl) return;

  const countEl = document.getElementById("data-count");

  function renderError(error) {
    const message = error?.message || "خطای ناشناخته";
    listEl.innerHTML = `
      <div class="data-state" role="alert">
        <strong>خواندن داده‌ها ممکن نشد</strong>
        <p>${esc(message)}</p>
        <button class="btn-secondary" type="button" id="data-retry-btn">تلاش دوباره</button>
      </div>`;
    document.getElementById("data-retry-btn")?.addEventListener("click", () => window.location.reload());
    if (countEl) countEl.textContent = "خطا در بارگذاری";
  }

  function renderEmpty() {
    listEl.innerHTML = `
      <div class="data-state">
        <strong>هنوز ردیفی ثبت نشده است</strong>
        <p>با اضافه شدن ردیف‌ها به data.js، همین فهرست خودکار پر می‌شود.</p>
        <a class="btn-primary" href="play.html">شروع بازی</a>
      </div>`;
    if (countEl) countEl.textContent = "۰ ردیف";
  }

  function rowHtml(it) {
    const meta = [];
    if (it.date) {
      meta.push(`<span class="src-meta-item"><span class="src-meta-k">تاریخ خبر</span><span>${esc(faDigits(it.date))}</span></span>`);
    }
    if (it.usdRate && !it.usdNative) {
      meta.push(`<span class="src-meta-item"><span class="src-meta-k">نرخ دلار روز</span><span>${esc(faNum(it.usdRate))} ریال</span></span>`);
    } else if (it.usdNative) {
      meta.push(`<span class="src-meta-item"><span class="src-meta-k">معادل دلاری</span><span>اعلام‌شده در خبر</span></span>`);
    }
    const source = it.source?.url
      ? `<a class="src-link" href="${esc(it.source.url)}" target="_blank" rel="noopener noreferrer">منبع: ${esc(it.source.name)} ↗</a>`
      : `<span class="src-link is-plain">${esc(it.source?.name || "منبع ثبت نشده")}</span>`;
    return `
      <li class="src-row${it.autoTotal ? " is-total" : ""}" style="--cat:${esc(it.color)}">
        <div class="src-body">
          <div class="src-titleline">
            <strong>${esc(it.label)}</strong>
            ${it.autoTotal ? '<span class="badge-auto">جمع خودکار</span>' : ""}
          </div>
          ${it.sublabel ? `<p class="src-sub">${esc(it.sublabel)}</p>` : ""}
          <div class="src-meta">
            ${meta.join("")}
            ${source}
          </div>
        </div>
        <div class="src-figs">
          <div><span>همت</span><strong>${esc(fmtAmount(it.amount))}</strong></div>
          <div><span>میلیارد دلار</span><strong>${esc(fmtUsd(it.usd))}</strong></div>
        </div>
      </li>`;
  }

  function renderList() {
    if (loadError) return renderError(loadError);
    const items = prepared.items;
    if (!items.length) return renderEmpty();

    const categories = prepared.categories;
    const rows = items.filter((it) => !it.autoTotal);
    const html = CAT_ORDER.map((catId) => {
      const cat = categories[catId];
      if (!cat) return "";
      const group = items.filter((it) => it.category === catId)
        .sort((a, b) => Number(Boolean(a.autoTotal)) - Number(Boolean(b.autoTotal)) || b.amount - a.amount);
      if (!group.length) return "";
      const groupRows = rows.filter((it) => it.category === catId);
      return `
        <section class="src-group" aria-labelledby="group-${catId}" style="--cat:${esc(cat.color)}">
          <header class="src-group-head">
            <h3 id="group-${catId}"><span class="src-group-dot" aria-hidden="true"></span>${esc(cat.label)}</h3>
            <span class="chip">${esc(faNum(groupRows.length))} ردیف</span>
          </header>
          <ol class="src-rows">${group.map(rowHtml).join("")}</ol>
        </section>`;
    }).join("");

    listEl.innerHTML = html || "";
    if (!listEl.innerHTML.trim()) return renderEmpty();
    if (countEl) countEl.textContent = `${faNum(items.length)} بلوک · ${faNum(rows.length)} ردیف با منبع`;
  }

  renderList();
})();
