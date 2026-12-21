/*
 * رنتریس (Rentris) — تتریسِ داده‌های رانت و فساد در ایران
 * ایده و فرم: Debtris / Information is Beautiful (دیوید مک‌کندلس)
 * فونت: وزیرکد (صابر راستی‌کردار)
 * GitHub: https://github.com/alirezach/rentris
 */
(() => {
  "use strict";

  /* ---------- DOM ---------- */
  const $ = (id) => document.getElementById(id);
  const els = {
    body: document.body,
    start: $("start-btn"),
    pause: $("pause-btn"),
    sound: $("sound-btn"),
    currency: $("currency-btn"),
    fullscreen: $("fullscreen-btn"),
    clearScores: $("clear-scores-btn"),
    board: $("board-card"),
    wellWrap: $("well-wrap"),
    well: $("well"),
    preview: $("preview"),
    overlay: $("overlay"),
    overlayTitle: $("overlay-title"),
    overlayBody: $("overlay-body"),
    overlayExtra: $("overlay-extra"),
    overlayActions: $("overlay-actions"),
    banner: $("banner"),
    bannerAmount: $("banner-amount"),
    bannerText: $("banner-text"),
    toast: $("toast"),
    score: $("score"),
    lines: $("lines"),
    onboard: $("onboard"),
    best: $("best"),
    level: $("level"),
    falling: $("falling"),
    fallingDot: $("falling-dot"),
    fallingAmount: $("falling-amount"),
    fallingUnit: $("falling-unit"),
    fallingLabel: $("falling-label"),
    fallingSub: $("falling-sub"),
    nextCategory: $("next-category"),
    nextAmount: $("next-amount"),
    nextUnit: $("next-unit"),
    nextLabel: $("next-label"),
    nextSub: $("next-sub"),
    nextSource: $("next-source"),
    chart: $("chart"),
    chartTotal: $("chart-total"),
    dataList: $("data-list"),
    dataCount: $("data-count"),
    boardSub: document.querySelector(".board-sub"),
    brandUnit: document.querySelector(".brand-unit"),
    dataChip: document.querySelector(".data-chip"),
    scoresList: $("scores-list"),
    scoresEmpty: $("scores-empty"),
    touch: {
      left: $("left-btn"),
      right: $("right-btn"),
      down: $("down-btn"),
      rotate: $("rotate-btn"),
      drop: $("drop-btn")
    }
  };

  const CFG = {
    maxW: 24,
    wells: [[24, 40], [24, 45], [24, 50], [24, 54], [24, 57]],
    maxShapeH: 50,
    level1Trim: 0,
    warmupGravity: 300,
    gravity: 210,
    gravityDecay: 0.83,
    minGravity: 30,
    lockDelay: 430,
    maxLockResets: 15,
    clearMs: 270,
    das: 155,
    arr: 38,
    softDropMs: 28,
  };

  const CAT_ORDER = ["public", "subsidy", "oil", "debt", "corruption"];

  let COLS = 24;
  let ROWS = 40;
  let CELL = 14;
  let VIEW = { cell: 14, dpr: 1 };
  let ctx = null;
  let pctx = null;

  let META = null;
  let CATEGORIES = null;
  let ITEMS = [];

  const S = {
    state: "loading",
    grid: new Int32Array(COLS * ROWS),
    blocks: new Map(),
    uidSeq: 1,
    piece: null,
    next: null,
    score: 0,
    lines: 0,
    level: 1,
    clearing: null,
    cleared: new Map(),
    dealtCells: 0,
    scoreUsd: 0,
    lastClear: null,
    prio: [],
    currency: "usd",
    pools: [],
    dealTier: 1,
    l1dealt: 0,
    l1fast: false,
    l1half: 0,
    fallT: 0,
    lockT: 0,
    lockResets: 0,
    dirty: true,
    overInfo: null,
    lastFrame: 0,
    savedRecord: null
  };

  const FX = { parts: [] };
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Helpers ---------- */
  const { faNum, fmtAmount, faDigits } = window.RentrisCore;

  /* ---------- Currency (همت / دلار) ---------- */
  const usdOfItem = (hmlt, item) => (item && item.amount > 0 ? hmlt * (item.usd / item.amount) : 0);

  const hmltParts = (hmlt) => {
    if (Math.abs(hmlt) >= 0.001) return { num: fmtAmount(hmlt), unit: "همت" };
    const millions = hmlt * 1e6;
    return { num: faNum(millions, Math.abs(millions) < 1 ? 1 : 0), unit: "میلیون تومان" };
  };

  const usdParts = (bn) => {
    if (bn === 0 || Math.abs(bn) >= 0.01) return { num: faNum(bn, Math.abs(bn % 1) > 0.001 ? 2 : 0), unit: "میلیارد دلار" };
    const dollars = bn * 1e9;
    if (Math.abs(dollars) >= 1000) return { num: faNum(dollars, 0), unit: "دلار" };
    return { num: faNum(dollars, Math.abs(dollars) < 1 ? 2 : 1), unit: "دلار" };
  };

  const moneyPair = (pair) => (S.currency === "usd" ? usdParts(pair.usd) : hmltParts(pair.hmlt));
  const moneyItem = (item, hmlt = item.amount) => moneyPair({ hmlt, usd: usdOfItem(hmlt, item) });
  const unitLabel = () => (S.currency === "usd" ? "میلیارد دلار" : "همت");
  const cellLabel = () => (S.currency === "usd"
    ? `هر خانه ≈ ${faNum(META.cellValueUsd * 1000)} میلیون دلار (${faNum(META.cellValueUsd, 2)} میلیارد دلار)`
    : `هر خانه ≈ ${faNum(META.cellValue)} همت (${faNum(META.cellValue)} هزار میلیارد تومان)`);
  const esc = (value) => String(value ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#039;");

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (_) {
        return false;
      }
    }
  };

  /* ---------- Sound ---------- */
  const Sound = {
    ctx: null,
    master: null,
    enabled: false,
    ensure() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.055;
          this.master.connect(this.ctx.destination);
        } catch (_) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    },
    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) this.ensure();
      return this.enabled;
    },
    blip(freq = 440, duration = 0.08, type = "square", gain = 1) {
      if (!this.enabled || !this.ctx || !this.master) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    move() { this.blip(210, 0.035, "square", 0.55); },
    rotate() { this.blip(330, 0.05, "square", 0.7); },
    lock() { this.blip(145, 0.09, "triangle", 0.95); },
    clear(rows = 1) {
      this.blip(510, 0.13, "square", 0.9);
      if (rows > 1) setTimeout(() => this.blip(660, 0.16, "square", 0.8), 90);
    },
    level() { this.blip(680, 0.14, "square", 0.8); },
    over() { this.blip(110, 0.38, "sawtooth", 0.9); }
  };

  /* ---------- Data preparation (shared with the data page via core.js) ---------- */
  const { applyCurrencyToItems, prepareData } = window.RentrisCore;

  /* ---------- Overlay, toast, banner ---------- */
  function showOverlay({ title, bodyHtml = "", extraHtml = "", actions = [], tone = "" }) {
    els.overlayTitle.textContent = title;
    els.overlayTitle.classList.toggle("accent", tone === "accent" || tone === "danger");
    els.overlayBody.innerHTML = bodyHtml;
    els.overlayExtra.innerHTML = extraHtml;
    els.overlayActions.innerHTML = "";

    actions.forEach((action) => {
      let btn;
      if (action.href) {
        btn = document.createElement("a");
        btn.href = action.href;
        btn.className = action.class || "btn-secondary";
      } else {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = action.class || "btn-secondary";
        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          action.onClick?.(btn);
        });
      }
      btn.textContent = action.label;
      els.overlayActions.appendChild(btn);
    });

    els.overlay.classList.remove("hidden");
    const focusable = els.overlayActions.querySelector("button, a");
    if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 30);
  }

  function hideOverlay() {
    els.overlay.classList.add("hidden");
    if (els.overlay.contains(document.activeElement)) document.activeElement.blur();
  }

  let toastTimer = 0;
  function toast(message, ms = 2100) {
    els.toast.textContent = message;
    els.toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("on"), ms);
  }

  function banner(pair, rows) {
    const money = moneyPair(pair);
    els.bannerAmount.textContent = `+${money.num} ${money.unit}`;
    els.bannerText.textContent = rows > 1 ? `${faNum(rows)} ردیف پاک شد` : "یک ردیف پاک شد";
    els.banner.classList.remove("on");
    void els.banner.offsetWidth;
    els.banner.classList.add("on");
  }

  /* ---------- Stats and panels ---------- */
  function updateStats() {
    const scorePair = { hmlt: S.score, usd: S.scoreUsd };
    const scoreMoney = moneyPair(scorePair);
    els.score.textContent = scoreMoney.num;
    els.score.nextElementSibling.textContent = scoreMoney.unit;
    els.lines.textContent = faNum(S.lines);
    els.level.textContent = faNum(S.level);
    const best = getScores()[0];
    if (!best) {
      els.best.textContent = "—";
      els.best.nextElementSibling.textContent = unitLabel();
    } else {
      const bestMoney = moneyPair({ hmlt: best.score, usd: best.usd || null });
      if (S.currency === "usd" && !best.usd) {
        els.best.textContent = "—";
        els.best.nextElementSibling.textContent = "میلیارد دلار";
      } else {
        els.best.textContent = bestMoney.num;
        els.best.nextElementSibling.textContent = bestMoney.unit;
      }
    }
  }

  function setFalling(item) {
    if (!item) {
      els.fallingAmount.textContent = "—";
      els.fallingUnit.textContent = unitLabel();
      els.fallingLabel.textContent = S.state === "play"
        ? "بلوک بعدی آماده می‌شود…"
        : S.state === "over"
          ? "بازی تمام شد؛ دوباره شروع کن"
          : "برای شروع، «شروع بازی» را بزنید";
      els.fallingSub.textContent = "";
      els.fallingDot.style.background = "";
      els.fallingDot.style.boxShadow = "";
      return;
    }
    const money = moneyItem(item);
    els.fallingAmount.textContent = money.num;
    els.fallingUnit.textContent = money.unit;
    els.fallingLabel.textContent = item.label;
    els.fallingSub.textContent = [item.sublabel, item.catLabel].filter(Boolean).join(" · ");
    els.fallingDot.style.background = item.color;
    els.fallingDot.style.boxShadow = `0 0 12px ${item.color}`;
  }

  function drawPreview(item) {
    const canvas = els.preview;
    if (!pctx) pctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 104;
    const h = canvas.clientHeight || 80;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pctx.clearRect(0, 0, w, h);

    if (!item) {
      pctx.strokeStyle = "rgba(148, 163, 184, .22)";
      pctx.setLineDash([4, 4]);
      pctx.strokeRect(14.5, 14.5, w - 29, h - 29);
      pctx.setLineDash([]);
      return;
    }

    const sh = item.shape;
    const cs = Math.max(2, Math.min((w - 22) / sh.w, (h - 18) / sh.h));
    const ox = (w - sh.w * cs) / 2;
    const oy = (h - sh.h * cs) / 2;
    for (const [x, y] of sh.cells) drawCell(pctx, ox + x * cs, oy + y * cs, cs, item.color);
  }

  function setNextSource(item) {
    const link = els.nextSource;
    if (!link) return;
    const source = item?.source;
    if (source && source.url) {
      link.href = source.url;
      link.setAttribute("aria-label", `منبع: ${source.name}`);
      link.innerHTML = `<span class="src-full">منبع: ${esc(source.name)} ↗</span><span class="src-short">منبع ↗</span>`;
      link.hidden = false;
    } else {
      link.removeAttribute("href");
      link.textContent = "";
      link.hidden = true;
    }
  }

  function updatePreview(item) {
    drawPreview(item);
    if (!item) {
      els.nextCategory.textContent = "—";
      els.nextAmount.textContent = "—";
      els.nextUnit.textContent = unitLabel();
      els.nextLabel.textContent = "در انتظار شروع";
      els.nextSub.textContent = "";
      setNextSource(null);
      return;
    }
    const money = moneyItem(item);
    els.nextCategory.textContent = item.catLabel;
    els.nextCategory.style.borderColor = `${item.color}66`;
    els.nextCategory.style.color = item.color;
    els.nextAmount.textContent = money.num;
    els.nextUnit.textContent = money.unit;
    els.nextLabel.textContent = item.label;
    els.nextSub.textContent = item.sublabel || "";
    setNextSource(item);
  }

  function updatePanels() {
    updatePreview(S.next?.it || null);
    setFalling(S.piece?.item || null);
  }

  function buildChart() {
    els.chart.innerHTML = "";
    CAT_ORDER.forEach((id) => {
      const cat = CATEGORIES[id];
      const row = document.createElement("div");
      row.className = "chart-row";
      row.innerHTML = `
        <div class="chart-top">
          <span class="chart-label"><span class="chart-dot" aria-hidden="true"></span><span>${esc(cat.label)}</span></span>
          <span class="chart-value">۰</span>
        </div>
        <div class="chart-track"><div class="chart-bar"></div></div>
      `;
      row.querySelector(".chart-dot").style.background = cat.color;
      row.querySelector(".chart-bar").style.background = cat.color;
      els.chart.appendChild(row);
    });

    const empty = document.createElement("p");
    empty.className = "chart-empty";
    empty.textContent = "زمین خالی است؛ با نشستن اولین بلوک، نمودار انباشت پر می‌شود.";
    els.chart.appendChild(empty);
  }

  function renderDataList() {
    if (!els.dataList) return;
    const rows = ITEMS.filter((it) => !it.autoTotal);
    els.dataList.innerHTML = "";
    if (els.dataCount) els.dataCount.textContent = `${faNum(rows.length)} ردیف با منبع`;
    CAT_ORDER.forEach((catId) => {
      const cat = CATEGORIES[catId];
      const group = rows.filter((it) => it.category === catId).sort((a, b) => b.amount - a.amount);
      if (!group.length) return;
      const head = document.createElement("li");
      head.className = "data-group";
      head.innerHTML = `<span class="data-dot" aria-hidden="true"></span><span>${esc(cat.label)}</span>`;
      head.querySelector(".data-dot").style.background = cat.color;
      els.dataList.appendChild(head);
      group.forEach((it) => {
        const li = document.createElement("li");
        li.className = "data-row";
        const dateText = it.date ? ` · تاریخ خبر ${faDigits(it.date)}` : "";
        const rateText = it.usdNative
          ? " · معادل دلاری اعلامی خبر"
          : ` · نرخ دلار ${faNum(it.usdRate)} ریال`;
        const sourceHtml = it.source?.url
          ? `<a class="data-source" href="${esc(it.source.url)}" target="_blank" rel="noopener noreferrer">منبع: ${esc(it.source.name)}</a>`
          : `<span class="data-source muted">${esc(it.source?.name || "منبع ثبت نشده")}</span>`;
        li.innerHTML = `
          <span class="data-dot" aria-hidden="true"></span>
          <div class="data-main">
            <strong>${esc(it.label)}</strong>
            <span class="data-meta">${fmtAmount(it.amount)} همت · ${faNum(it.usd, it.usd < 1 ? 3 : 2)} میلیارد دلار${dateText}${rateText}</span>
            ${sourceHtml}
          </div>`;
        li.querySelector(".data-dot").style.background = it.color;
        els.dataList.appendChild(li);
      });
    });
  }

  function renderChart() {
    const totals = Object.fromEntries(CAT_ORDER.map((id) => [id, 0]));
    const totalsUsd = Object.fromEntries(CAT_ORDER.map((id) => [id, 0]));
    let total = 0;
    let totalUsd = 0;

    S.blocks.forEach((rec) => {
      const denom = rec.n || rec.item.n;
      const share = rec.item.amount * (rec.remaining / denom);
      const shareUsd = rec.item.usd * (rec.remaining / denom);
      if (totals[rec.item.category] !== undefined) {
        totals[rec.item.category] += share;
        totalsUsd[rec.item.category] += shareUsd;
      }
      total += share;
      totalUsd += shareUsd;
    });

    const empty = els.chart.querySelector(".chart-empty");
    const rows = els.chart.querySelectorAll(".chart-row");
    if (!S.blocks.size) {
      rows.forEach((row) => { row.style.display = "none"; });
      empty.style.display = "";
      els.chartTotal.textContent = "۰";
      els.chartTotal.dataset.unit = unitLabel();
      els.chart.setAttribute("aria-label", "نمودار انباشت روی زمین؛ هنوز بلوکی ننشسته است");
      return;
    }

    empty.style.display = "none";
    rows.forEach((row, index) => {
      const id = CAT_ORDER[index];
      const pair = moneyPair({ hmlt: totals[id], usd: totalsUsd[id] });
      row.style.display = "";
      row.querySelector(".chart-value").textContent = `${pair.num} ${pair.unit}`;
      row.querySelector(".chart-bar").style.width = `${clamp((totals[id] / total) * 100, totals[id] > 0 ? 2 : 0, 100)}%`;
    });
    const totalPair = moneyPair({ hmlt: total, usd: totalUsd });
    els.chartTotal.textContent = `${totalPair.num} ${totalPair.unit}`;
    els.chart.setAttribute("aria-label", `نمودار انباشت روی زمین؛ مجموع ${totalPair.num} ${totalPair.unit}`);
  }

  function updateOnboard() {
    let total = 0;
    let totalUsd = 0;
    S.blocks.forEach((rec) => {
      const denom = rec.n || rec.item.n;
      const share = rec.item.amount * (rec.remaining / denom);
      total += share;
      totalUsd += rec.item.usd * (rec.remaining / denom);
    });
    const pair = moneyPair({ hmlt: total, usd: totalUsd });
    els.onboard.textContent = pair.num;
    els.onboard.nextElementSibling.textContent = pair.unit;
    renderChart();
  }

  /* ---------- High scores ---------- */
  const HS_KEY = "rentris.scores.v1";
  const getScores = () => storage.get(HS_KEY, []).filter((r) => r && Number.isFinite(r.score));
  const saveScores = (scores) => storage.set(HS_KEY, scores);

  function qualifiesForBoard(score) {
    if (!(score > 0)) return false;
    const scores = getScores();
    return scores.length < 10 || score > scores[scores.length - 1].score;
  }

  function addScore(name, score) {
    const record = {
      name: String(name || "ناشناس").trim().slice(0, 14) || "ناشناس",
      score,
      usd: Number(S.scoreUsd.toFixed(6)) || null,
      at: Date.now()
    };
    const scores = getScores();
    scores.push(record);
    scores.sort((a, b) => b.score - a.score || a.at - b.at);
    saveScores(scores.slice(0, 10));
    S.savedRecord = record;
    return record;
  }

  function renderScores(currentRecord = null) {
    const scores = getScores().slice(0, 5);
    els.scoresList.innerHTML = "";
    els.scoresEmpty.classList.toggle("hidden", scores.length > 0);
    els.clearScores.disabled = scores.length === 0;

    scores.forEach((record, index) => {
      const li = document.createElement("li");
      li.className = "score-row" + (currentRecord && record.at === currentRecord.at ? " current" : "");
      li.innerHTML = `
        <span>${faNum(index + 1)}</span>
        <span class="score-name">${esc(record.name)}</span>
        <span class="score-amount">${record.usd && S.currency === "usd" ? usdParts(record.usd).num : fmtAmount(record.score)}</span>
      `;
      els.scoresList.appendChild(li);
    });

    updateStats();
  }

  /* ---------- Canvas rendering ---------- */
  function roundRect(context, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
  }

  function drawCell(context, px, py, size, color, active = false) {
    const inset = Math.max(0.45, size * 0.06);
    const cw = size - inset * 2;
    const ch = size - inset * 2;
    if (cw <= 0 || ch <= 0) return;
    const r = Math.min(3, size * 0.16);

    roundRect(context, px + inset, py + inset, cw, ch, r);
    context.fillStyle = color;
    context.fill();

    if (size >= 7) {
      roundRect(context, px + inset + 1, py + inset + 1, cw - 2, Math.max(1, ch * 0.22), r * 0.6);
      context.fillStyle = active ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.16)";
      context.fill();

      roundRect(context, px + inset + 1, py + inset + ch * 0.68, cw - 2, Math.max(1, ch * 0.24), r * 0.6);
      context.fillStyle = "rgba(0,0,0,.2)";
      context.fill();
    }

    context.strokeStyle = active ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.12)";
    context.lineWidth = 1;
    roundRect(context, px + inset + 0.5, py + inset + 0.5, cw - 1, ch - 1, r);
    context.stroke();
  }

  function syncViewport() {
    const vv = window.visualViewport;
    const h = Math.round((vv && vv.height) || window.innerHeight || document.documentElement.clientHeight || 0);
    if (h > 0) document.documentElement.style.setProperty("--app-h", `${h}px`);
  }

  function layout() {
    syncViewport();
    if (!ctx) ctx = els.well.getContext("2d");
    const wrapWidth = els.wellWrap.clientWidth || 320;
    const wrapHeight = els.wellWrap.clientHeight || 420;
    const style = getComputedStyle(els.wellWrap);
    const availW = Math.max(1, wrapWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    const availH = Math.max(1, wrapHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
    const cell = Math.max(1, Math.min(availW / COLS, availH / ROWS));
    const dpr = window.devicePixelRatio || 1;

    CELL = cell;
    VIEW = { cell, dpr };
    const cssW = COLS * cell;
    const cssH = ROWS * cell;
    els.well.style.width = `${cssW}px`;
    els.well.style.height = `${cssH}px`;
    els.well.width = Math.round(cssW * dpr);
    els.well.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S.dirty = true;
  }

  function addParticles(cells, color, amount = 1) {
    if (REDUCED || FX.parts.length > 180) return;
    for (const [x, y] of cells) {
      for (let i = 0; i < amount; i++) {
        FX.parts.push({
          x: (x + Math.random()) * CELL,
          y: (y + Math.random()) * CELL,
          vx: (Math.random() - 0.5) * CELL * 0.24,
          vy: (Math.random() - 0.8) * CELL * 0.2,
          life: 0,
          ttl: 320 + Math.random() * 320,
          color,
          size: Math.max(1.2, CELL * 0.13)
        });
      }
    }
  }

  function updateFx(dt) {
    if (!FX.parts.length) return;
    FX.parts = FX.parts.filter((p) => {
      p.life += dt;
      p.x += p.vx * dt * 0.06;
      p.y += p.vy * dt * 0.06;
      p.vy += dt * 0.004;
      return p.life < p.ttl;
    });
  }

  function draw() {
    if (!ctx) return;
    const w = COLS * CELL;
    const h = ROWS * CELL;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#080D15");
    bg.addColorStop(1, "#0B121C");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(148, 163, 184, .07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x++) {
      ctx.moveTo(x * CELL + 0.5, 0);
      ctx.lineTo(x * CELL + 0.5, h);
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.moveTo(0, y * CELL + 0.5);
      ctx.lineTo(w, y * CELL + 0.5);
    }
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 107, 90, .05)";
    ctx.fillRect(0, 0, w, 3 * CELL);
    ctx.strokeStyle = "rgba(255, 107, 90, .22)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, 3 * CELL + 0.5);
    ctx.lineTo(w, 3 * CELL + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    if (S.clearing) {
      const flash = 0.32 + Math.abs(Math.sin(S.clearing.t / 45)) * 0.4;
      for (const y of S.clearing.rows) {
        ctx.fillStyle = `rgba(255, 197, 61, ${flash})`;
        ctx.fillRect(0, y * CELL, w, CELL);
      }
    }

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const uid = S.grid[y * COLS + x];
        if (!uid) continue;
        const rec = S.blocks.get(uid);
        if (!rec) continue;
        drawCell(ctx, x * CELL, y * CELL, CELL, rec.item.color, false);
      }
    }

    const p = S.piece;
    if (p && S.state === "play") {
      let gy = p.y;
      while (!collides(p.cells, p.x, gy + 1)) gy++;
      if (gy > p.y) {
        ctx.strokeStyle = p.item.color;
        ctx.globalAlpha = 0.22;
        for (const [cx, cy] of p.cells) {
          ctx.strokeRect((p.x + cx) * CELL + 2, (gy + cy) * CELL + 2, CELL - 4, CELL - 4);
        }
        ctx.globalAlpha = 1;
      }
      for (const [cx, cy] of p.cells) {
        drawCell(ctx, (p.x + cx) * CELL, (p.y + cy) * CELL, CELL, p.item.color, true);
      }
    }

    for (const part of FX.parts) {
      const alpha = 1 - part.life / part.ttl;
      ctx.globalAlpha = alpha * 0.8;
      ctx.fillStyle = part.color;
      ctx.fillRect(part.x, part.y, part.size, part.size);
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = "rgba(148, 163, 184, .14)";
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  }

  /* ---------- Game mechanics ---------- */
  function collides(cells, px, py) {
    for (const [cx, cy] of cells) {
      const x = px + cx;
      const y = py + cy;
      if (x < 0 || x >= COLS || y >= ROWS) return true;
      if (y >= 0 && S.grid[y * COLS + x]) return true;
    }
    return false;
  }

  function setWell([nc, nr], animate = false) {
    if (nc === COLS && nr === ROWS) return;
    const oc = COLS;
    const orows = ROWS;
    const old = S.grid;
    const next = new Int32Array(nc * nr);
    const dx = Math.floor((nc - oc) / 2);
    const dy = nr - orows;

    for (let y = 0; y < orows; y++) {
      for (let x = 0; x < oc; x++) {
        const value = old[y * oc + x];
        if (!value) continue;
        const X = x + dx;
        const Y = y + dy;
        if (X >= 0 && X < nc && Y >= 0 && Y < nr) next[Y * nc + X] = value;
      }
    }

    COLS = nc;
    ROWS = nr;
    S.grid = next;
    FX.parts = [];
    layout();
  }

  const wellFor = (level) => CFG.wells[clamp(level, 1, CFG.wells.length) - 1];

  function buildPools() {
    const byTier = [[], [], [], [], []];
    ITEMS.forEach((item) => byTier[item.tier - 1].push(item));
    byTier.forEach(shuffle);

    const keep = Math.max(4, byTier[0].length - CFG.level1Trim);
    byTier[0] = byTier[0].slice(0, keep);
    S.pools = byTier;
    S.l1half = Math.ceil(byTier[0].length / 2);

    S.dealTier = 1;
  }

  function drawItem() {
    let tier = S.dealTier;
    while (tier <= 5 && !S.pools[tier - 1]?.length) tier++;
    if (tier > 5) return null;
    S.dealTier = tier;

    const item = S.pools[tier - 1].pop();
    return item ? { it: item, tier, filler: false } : null;
  }

  function newGame() {
    Sound.ensure();
    setWell(wellFor(1), false);
    S.grid.fill(0);
    S.blocks.clear();
    S.uidSeq = 1;
    S.score = 0;
    S.lines = 0;
    S.level = 1;
    S.clearing = null;
    S.cleared = new Map();
    S.dealtCells = 0;
    S.scoreUsd = 0;
    S.lastClearItem = null;
    S.savedRecord = null;
    S.prio = ITEMS.filter((item) => typeof item.priority === "number").sort((a, b) => a.priority - b.priority);
    buildPools();
    S.next = drawItem();
    S.state = "play";
    S.dirty = true;
    hideOverlay();
    updateStats();
    updateOnboard();
    updatePanels();
    syncActions();
    setBodyState();
    spawn();
  }

  function spawn() {
    const deal = S.next;
    if (!deal) {
      S.piece = null;
      updatePanels();
      gameOver("empty");
      return;
    }

    const item = deal.it;
    S.next = drawItem();

    if (deal.tier === 1 && !S.l1fast && ++S.l1dealt > S.l1half) {
      S.l1fast = true;
      Sound.level();
      toast("مرحله ۱ · بخش دوم · سرعت بیشتر شد");
    }

    if (deal.tier > S.level) {
      S.level = deal.tier;
      updateStats();
      Sound.level();
      setWell(wellFor(S.level), true);
      toast(`مرحله ${faNum(S.level)} · ${tierRange(S.level)} · دوربین عقب می‌رود`);
    }

    const sh = item.shape;
    S.piece = {
      item,
      uid: S.uidSeq++,
      n: item.n,
      cells: sh.cells.map((cell) => cell.slice()),
      w: sh.w,
      h: sh.h,
      x: Math.floor((COLS - sh.w) / 2),
      y: 0
    };
    S.fallT = 0;
    S.lockT = 0;
    S.lockResets = 0;
    updatePanels();

    if (sh.h > ROWS || sh.w > COLS) return gameOver("toobig", item);
    if (collides(S.piece.cells, S.piece.x, S.piece.y)) return gameOver("topout", item);
  }

  function tierRange(level) {
    const usd = S.currency === "usd";
    const tiers = usd ? META.tiersUsd : META.tiers;
    const unit = usd ? "میلیارد دلار" : "همت";
    const f = (value) => `${faNum(value, 2)} ${unit}`;
    return [
      `تا ${f(tiers[0])}`,
      `${f(tiers[0])} تا ${f(tiers[1])}`,
      `${f(tiers[1])} تا ${f(tiers[2])}`,
      `${f(tiers[2])} تا ${f(tiers[3])}`,
      `بیش از ${f(tiers[3])}`
    ][level - 1] || "";
  }

  function reshapePiece() {
    const old = S.piece;
    if (!old) return;
    const sh = old.item.shape;
    S.piece = {
      item: old.item,
      uid: old.uid,
      n: old.item.n,
      cells: sh.cells.map((cell) => cell.slice()),
      w: sh.w,
      h: sh.h,
      x: Math.floor((COLS - sh.w) / 2),
      y: 0
    };
    S.fallT = 0;
    S.lockT = 0;
    S.lockResets = 0;
    S.dirty = true;
    if (sh.h > ROWS || sh.w > COLS) return gameOver("toobig", old.item);
    let placed = null;
    for (let y = 0; y <= ROWS - sh.h && !placed; y++) {
      if (!collides(S.piece.cells, S.piece.x, y)) placed = { x: S.piece.x, y };
    }
    if (!placed) {
      for (let k = 1; k <= 4 && !placed; k++) {
        for (const x of [S.piece.x - k, S.piece.x + k]) {
          if (x < 0 || x + sh.w > COLS) continue;
          if (!collides(S.piece.cells, x, 0)) placed = { x, y: 0 };
        }
      }
    }
    if (!placed) return gameOver("topout", old.item);
    S.piece.x = placed.x;
    S.piece.y = placed.y;
    updatePanels();
  }

  function tryMove(dx, dy) {
    const p = S.piece;
    if (!p) return false;
    if (collides(p.cells, p.x + dx, p.y + dy)) return false;
    p.x += dx;
    p.y += dy;
    if (S.lockT > 0 && S.lockResets < CFG.maxLockResets) {
      S.lockT = 0;
      S.lockResets++;
    }
    return true;
  }

  const playerMove = (dx) => {
    if (tryMove(dx, 0)) {
      Sound.move();
      S.dirty = true;
    }
  };

  function rotate(dir) {
    const p = S.piece;
    if (!p || (p.w === 1 && p.h === 1)) return;
    const { w, h } = p;
    const nextCells = p.cells.map(([x, y]) => dir > 0 ? [h - 1 - y, x] : [y, w - 1 - x]);
    const nw = h;
    const nh = w;
    const bx = p.x + Math.floor((w - nw) / 2);
    const by = p.y + Math.floor((h - nh) / 2);
    const kicks = [[0, 0]];
    const kmax = Math.ceil(nw / 2) + 1;
    for (let k = 1; k <= kmax; k++) kicks.push([-k, 0], [k, 0]);
    kicks.push([0, -1], [-1, -1], [1, -1], [0, -2]);

    for (const [kx, ky] of kicks) {
      if (!collides(nextCells, bx + kx, by + ky)) {
        p.cells = nextCells;
        p.w = nw;
        p.h = nh;
        p.x = bx + kx;
        p.y = by + ky;
        if (S.lockT > 0 && S.lockResets < CFG.maxLockResets) {
          S.lockT = 0;
          S.lockResets++;
        }
        Sound.rotate();
        S.dirty = true;
        return;
      }
    }
  }

  function hardDrop() {
    const p = S.piece;
    if (!p) return;
    const y0 = p.y;
    while (!collides(p.cells, p.x, p.y + 1)) p.y++;
    if (p.y - y0 > 1) Sound.blip(90, 0.05, "triangle", 0.8);
    lock(true);
  }

  function lock(hard = false) {
    const p = S.piece;
    if (!p) return;
    for (const [cx, cy] of p.cells) {
      const gx = p.x + cx;
      const gy = p.y + cy;
      if (gy < 0) return gameOver("topout", p.item);
      S.grid[gy * COLS + gx] = p.uid;
    }

    S.blocks.set(p.uid, { item: p.item, remaining: p.cells.length, n: p.n });
    S.dealtCells += p.cells.length;
    addParticles(p.cells, "#C9C6D8", hard ? 2 : 1);
    Sound.lock();
    S.piece = null;
    S.dirty = true;
    setFalling(null);
    updateOnboard();

    const full = [];
    for (let y = 0; y < ROWS; y++) {
      let isFull = true;
      for (let x = 0; x < COLS; x++) {
        if (!S.grid[y * COLS + x]) {
          isFull = false;
          break;
        }
      }
      if (isFull) full.push(y);
    }

    if (full.length) {
      S.clearing = { rows: full, t: 0 };
      for (const y of full) {
        for (let x = 0; x < COLS; x++) {
          const rec = S.blocks.get(S.grid[y * COLS + x]);
          if (rec) addParticles([[x, y]], rec.item.color, REDUCED ? 1 : 2);
        }
      }
      Sound.clear(full.length);
    } else {
      spawn();
    }
  }

  function finishClear() {
    const rows = new Set(S.clearing.rows);
    const cellValue = META.cellValue;
    let gainedUsd = 0;

    for (const y of rows) {
      for (let x = 0; x < COLS; x++) {
        const uid = S.grid[y * COLS + x];
        const rec = S.blocks.get(uid);
        if (!rec) continue;
        if (!S.lastClearItem) S.lastClearItem = rec.item;
        const denom = rec.n || rec.item.n;
        const hmltShare = rec.item.amount / denom;
        const usdShare = rec.item.usd / denom;
        S.scoreUsd += usdShare;
        gainedUsd += usdShare;
        const old = S.cleared.get(rec.item.id) || { item: rec.item, amount: 0, usd: 0 };
        old.amount += hmltShare;
        old.usd += usdShare;
        S.cleared.set(rec.item.id, old);
        rec.remaining -= 1;
      }
    }

    let dst = ROWS - 1;
    for (let src = ROWS - 1; src >= 0; src--) {
      if (rows.has(src)) continue;
      if (dst !== src) S.grid.copyWithin(dst * COLS, src * COLS, src * COLS + COLS);
      dst--;
    }
    for (let y = dst; y >= 0; y--) S.grid.fill(0, y * COLS, y * COLS + COLS);

    for (const [uid, rec] of [...S.blocks]) {
      if (rec.remaining <= 0) S.blocks.delete(uid);
    }

    const n = rows.size;
    S.lines += n;
    S.score += n * COLS * cellValue;
    banner({ hmlt: n * COLS * cellValue, usd: gainedUsd }, n);
    S.clearing = null;
    S.dirty = true;
    updateStats();
    updateOnboard();
    spawn();
  }

  function gameOver(reason, item = null) {
    S.overInfo = { reason, item };
    S.piece = null;
    S.clearing = null;
    S.state = "over";
    Sound.over();
    setFalling(null);
    syncActions();
    setBodyState();
    updateStats();
    showSummary();
  }

  function summaryReason() {
    const { reason, item } = S.overInfo || {};
    const itemText = item ? `<strong>${esc(item.label)}</strong> ${moneyItem(item).num} ${moneyItem(item).unit}` : "";
    if (reason === "quit") {
      return { title: "بازی را رها کردی", body: "میلیاردها همچنان می‌بارند؛ هر وقت آماده بودی برگرد." };
    }
    if (reason === "empty") {
      return { title: "همهٔ داده‌ها معامله شد", body: "هیچ بلوک دیگری در این مجموعه داده باقی نمانده است." };
    }
    if (reason === "toobig") {
      return {
        title: "این بلوک جا نشد",
        body: `${itemText}\nاین بلوک برای کل زمین بزرگ‌تر از آن است که جا شود.`
      };
    }
    return {
      title: "زمین پر شد",
      body: `ستون‌ها به سقف زمین رسیدند.\nآخرین بلوک: ${itemText}`
    };
  }

  function showSummary() {
    const { title, body } = summaryReason();
    const top = [...S.cleared.values()]
      .sort((a, b) => (S.currency === "usd" ? b.usd - a.usd : b.amount - a.amount))
      .slice(0, 3);
    const stats = `
      <div class="summary-grid">
        <div><span>پاک‌شده</span><strong>${moneyPair({ hmlt: S.score, usd: S.scoreUsd }).num}</strong><small>${moneyPair({ hmlt: S.score, usd: S.scoreUsd }).unit}</small></div>
        <div><span>ردیف</span><strong>${faNum(S.lines)}</strong><small>ردیف</small></div>
        <div><span>مرحله</span><strong>${faNum(S.level)}</strong><small>از ${faNum(5)}</small></div>
      </div>
    `;
    const topHtml = top.length
      ? `<div class="mini-list">${top.map((rec) => `
          <div><span>${esc(rec.item.label)}</span><strong>${moneyPair({ hmlt: rec.amount, usd: rec.usd }).num}</strong></div>
        `).join("")}</div>`
      : `<p class="empty-note">هنوز ردیفی پاک نشده است.</p>`;
    const extra = `${stats}<div class="summary-block"><div class="k">بزرگ‌ترین پاک‌شده‌ها</div>${topHtml}</div>`;

    let actions = [
      { label: "شروع دوباره", class: "btn-primary", onClick: () => newGame() },
      { label: "صفحهٔ اصلی", class: "btn-secondary", href: "index.html" }
    ];
    let extraHtml = extra;

    if (qualifiesForBoard(S.score) && !S.savedRecord) {
      extraHtml += `
        <form class="hs-form" id="hs-form">
          <label for="hs-name">نام تو</label>
          <input id="hs-name" name="name" maxlength="14" autocomplete="nickname" placeholder="ناشناس">
          <button class="btn-secondary" type="submit">ثبت رکورد</button>
        </form>
      `;
    } else if (S.savedRecord) {
      extraHtml += `<p class="saved-note">رکورد با نام «${esc(S.savedRecord.name)}» ثبت شد.</p>`;
    }

    showOverlay({ title, bodyHtml: body, extraHtml, actions, tone: "accent" });

    const form = document.getElementById("hs-form");
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = document.getElementById("hs-name");
      addScore(input.value, S.score);
      toast("رکورد ثبت شد.");
      showSummary();
    });
  }

  function showTitle() {
    S.state = "intro";
    setBodyState();
    syncActions();
    const best = getScores()[0];
    const extra = best
      ? `<p class="best-note">بهترین رکورد این مرورگر: <strong>${moneyPair({ hmlt: best.score, usd: best.usd }).num}</strong> ${moneyPair({ hmlt: best.score, usd: best.usd }).unit}</p>`
      : `<p class="best-note">هنوز رکوردی ثبت نشده است.</p>`;
    showOverlay({
      title: "نفت، یارانه و فسادهای ایران روی هم می‌نشینند",
      bodyHtml: `${cellLabel()} است.\nردیف کامل را پاک کن و نگذار ستون‌ها به سقف زمین برسند.`,
      extraHtml: extra,
      actions: [{ label: "شروع بازی", class: "btn-primary", onClick: () => newGame() }]
    });
  }

  function showLoading() {
    showOverlay({
      title: "در حال آماده‌سازی داده‌ها…",
      bodyHtml: "فایل داده و فونت فارسی بارگذاری می‌شوند.",
      extraHtml: '<div class="loader" aria-hidden="true"><span></span><span></span><span></span></div>'
    });
  }

  function showError(error) {
    S.state = "error";
    setBodyState();
    syncActions();
    showOverlay({
      title: "داده‌ها بارگذاری نشد",
      bodyHtml: "امکان شروع بازی نیست؛ لطفاً صفحه را دوباره بارگذاری کن.",
      extraHtml: `<span class="error-note">${esc(error?.message || "خطای ناشناخته")}</span>`,
      actions: [{ label: "تلاش دوباره", class: "btn-primary", onClick: () => window.location.reload() }],
      tone: "danger"
    });
  }

  function togglePause(force) {
    if (S.state === "play" && force !== false) {
      S.state = "pause";
      showOverlay({
        title: "بازی متوقف شد",
        bodyHtml: "بلوک‌ها همین‌جا منتظر می‌مانند.",
        actions: [
          { label: "ادامهٔ بازی", class: "btn-primary", onClick: () => togglePause(false) },
          { label: "پایان بازی", class: "btn-danger", onClick: () => gameOver("quit") },
          { label: "صفحهٔ اصلی", class: "btn-secondary", href: "index.html" }
        ]
      });
      syncActions();
      setBodyState();
    } else if (S.state === "pause" && force !== true) {
      S.state = "play";
      hideOverlay();
      syncActions();
      setBodyState();
      S.lastFrame = performance.now();
    }
  }

  function setBodyState() {
    const playing = S.state === "play" || S.state === "pause";
    els.body.classList.toggle("is-playing", playing);
    els.body.classList.toggle("is-paused", S.state === "pause");
    els.body.classList.toggle("is-over", S.state === "over");
    els.body.classList.toggle("is-ready", ["intro", "play", "pause", "over"].includes(S.state));
  }

  function syncActions() {
    if (els.start) {
      const startLabel = S.state === "play"
        ? "توقف بازی"
        : S.state === "pause"
          ? "ادامهٔ بازی"
          : "شروع بازی";
      els.start.textContent = startLabel;
      els.start.disabled = S.state === "loading" || S.state === "error";
    }
    els.pause.disabled = !["play", "pause"].includes(S.state);
    const paused = S.state === "pause";
    els.pause.querySelector(".btn-label").textContent = paused ? "ادامه" : "توقف";
    els.pause.title = paused ? "ادامهٔ بازی" : "توقف بازی";
    els.pause.setAttribute("aria-label", paused ? "ادامهٔ بازی" : "توقف بازی");
  }

  /* ---------- Loop and input ---------- */
  const input = { moveDir: 0, moveT: 0, left: false, right: false, down: false, downT: 0 };

  function pressMove(dir) {
    if (dir < 0) input.left = true;
    if (dir > 0) input.right = true;
    input.moveDir = dir;
    input.moveT = 0;
    playerMove(dir);
  }

  function releaseMove(dir) {
    if (dir < 0) input.left = false;
    if (dir > 0) input.right = false;
    if (input.moveDir === dir) {
      input.moveDir = (dir < 0 && input.right) ? 1 : (dir > 0 && input.left) ? -1 : 0;
      input.moveT = 0;
      if (input.moveDir) playerMove(input.moveDir);
    }
  }

  function updatePlay(dt) {
    const p = S.piece;
    if (!p) return;

    if (input.moveDir) {
      input.moveT += dt;
      while (input.moveT >= CFG.das + CFG.arr) {
        playerMove(input.moveDir);
        input.moveT -= CFG.arr;
        if (!S.piece) return;
      }
    }

    if (input.down) {
      input.downT += dt;
      while (input.downT >= CFG.softDropMs) {
        input.downT -= CFG.softDropMs;
        if (tryMove(0, 1)) {
          S.fallT = 0;
          S.dirty = true;
        } else {
          break;
        }
        if (!S.piece) return;
      }
    }

    const grounded = collides(p.cells, p.x, p.y + 1);
    if (grounded) {
      S.lockT += dt;
      if (S.lockT >= CFG.lockDelay) lock(false);
    } else {
      const gravity = S.level === 1 && !S.l1fast
        ? CFG.warmupGravity
        : Math.max(CFG.minGravity, CFG.gravity * Math.pow(CFG.gravityDecay, S.level - 1));
      S.fallT += dt;
      while (S.fallT >= gravity) {
        S.fallT -= gravity;
        if (!tryMove(0, 1)) break;
        S.dirty = true;
        if (!S.piece) return;
      }
    }
  }

  function updateClearing(dt) {
    if (!S.clearing) return;
    S.clearing.t += dt;
    if (S.clearing.t >= CFG.clearMs) finishClear();
  }

  function frame(ts) {
    const dt = Math.min(60, ts - (S.lastFrame || ts));
    S.lastFrame = ts;
    if (S.state === "play") updatePlay(dt);
    if (S.state === "play" || S.state === "over") updateClearing(dt);
    updateFx(dt);
    if (S.dirty || FX.parts.length || S.clearing) draw();
    requestAnimationFrame(frame);
  }

  function isTypingTarget(target) {
    return target instanceof HTMLElement && target.matches("input, textarea, select");
  }

  window.addEventListener("keydown", (event) => {
    if (isTypingTarget(event.target)) return;
    const key = event.key;

    if (S.state === "play") {
      const gameKeys = ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " ", "Spacebar", "x", "X", "z", "Z", "p", "P", "m", "M", "d", "D"];
      if (gameKeys.includes(key)) event.preventDefault();
      if (event.repeat) return;

      switch (key) {
        case "ArrowLeft": input.left = true; pressMove(-1); break;
        case "ArrowRight": input.right = true; pressMove(1); break;
        case "ArrowDown": input.down = true; input.downT = CFG.softDropMs; break;
        case "ArrowUp": case "x": case "X": rotate(1); break;
        case "z": case "Z": rotate(-1); break;
        case " ": case "Spacebar": hardDrop(); break;
        case "p": case "P": case "Escape": togglePause(); break;
        case "m": case "M": syncSound(); break;
        case "d": case "D": syncCurrency(); break;
        default: break;
      }
      return;
    }

    if ((S.state === "intro" || S.state === "over") && (key === "Enter" || key === " ")) {
      event.preventDefault();
      newGame();
    } else if (S.state === "pause" && (key === "p" || key === "P" || key === "Escape")) {
      event.preventDefault();
      togglePause(false);
    } else if (key === "m" || key === "M") {
      syncSound();
    } else if (key === "d" || key === "D") {
      syncCurrency();
    }
  });

  window.addEventListener("keyup", (event) => {
    if (isTypingTarget(event.target)) return;
    if (event.key === "ArrowLeft") releaseMove(-1);
    if (event.key === "ArrowRight") releaseMove(1);
    if (event.key === "ArrowDown") {
      input.down = false;
      input.downT = 0;
    }
  });

  function bindContact(element, onStart, onMove, onEnd) {
    let active = null;
    const start = (id, point, event) => {
      if (active !== null) return;
      event.preventDefault();
      active = id;
      onStart(point);
    };
    const move = (id, point, event) => {
      if (id !== active) return;
      event.preventDefault();
      onMove?.(point);
    };
    const end = (id, cancelled = false) => {
      if (id !== active || active === null) return;
      active = null;
      onEnd?.(cancelled);
    };
    if (window.PointerEvent) {
      element.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || active !== null) return;
        start(event.pointerId, event, event);
        try { element.setPointerCapture(event.pointerId); } catch (_) {}
      });
      element.addEventListener("pointermove", (event) => move(event.pointerId, event, event));
      window.addEventListener("pointerup", (event) => end(event.pointerId));
      window.addEventListener("pointercancel", (event) => end(event.pointerId, true));
      element.addEventListener("lostpointercapture", (event) => end(event.pointerId, true));
    } else {
      element.addEventListener("touchstart", (event) => {
        const touch = event.changedTouches[0];
        if (touch) start(touch.identifier, touch, event);
      }, { passive: false });
      element.addEventListener("touchmove", (event) => {
        for (const touch of event.changedTouches) move(touch.identifier, touch, event);
      }, { passive: false });
      for (const type of ["touchend", "touchcancel"]) {
        window.addEventListener(type, (event) => {
          for (const touch of event.changedTouches) end(touch.identifier, type === "touchcancel");
        });
      }
    }
    window.addEventListener("blur", () => end(active, true));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) end(active, true);
    });
    element.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  function bindHoldButton(button, onDown, onUp) {
    let lastContact = -Infinity;
    bindContact(button, () => {
      lastContact = performance.now();
      onDown();
    }, null, () => {
      lastContact = performance.now();
      onUp?.();
    });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      if (event.detail !== 0 && performance.now() - lastContact < 700) return;
      onDown();
      onUp?.();
    });
  }

  function bindTouchControls() {
    bindHoldButton(els.touch.left, () => pressMove(-1), () => releaseMove(-1));
    bindHoldButton(els.touch.right, () => pressMove(1), () => releaseMove(1));
    bindHoldButton(els.touch.down, () => {
      input.down = true;
      input.downT = CFG.softDropMs;
    }, () => {
      input.down = false;
      input.downT = 0;
    });
    bindHoldButton(els.touch.rotate, () => rotate(1));
    bindHoldButton(els.touch.drop, () => hardDrop());

    let gesture = null;
    bindContact(els.wellWrap, (point) => {
      gesture = S.state === "play" ? {
        x: point.clientX, y: point.clientY, moved: false, piece: S.piece
      } : null;
    }, (point) => {
      if (!gesture || S.state !== "play" || S.piece !== gesture.piece) return;
      const step = Math.max(12, CELL);
      const dx = point.clientX - gesture.x;
      const dy = point.clientY - gesture.y;
      if (Math.abs(dx) >= step) {
        const dir = Math.sign(dx);
        const count = Math.min(COLS, Math.floor(Math.abs(dx) / step));
        for (let i = 0; i < count; i++) playerMove(dir);
        gesture.x += dir * count * step;
        gesture.moved = true;
      }
      if (dy >= step) {
        const count = Math.min(ROWS, Math.floor(dy / step));
        for (let i = 0; i < count; i++) {
          if (!tryMove(0, 1)) break;
        }
        S.dirty = true;
        gesture.y += count * step;
        gesture.moved = true;
      } else if (dy <= -step) {
        gesture.moved = true;
      }
    }, (cancelled) => {
      if (!cancelled && S.state === "play" && gesture && !gesture.moved && S.piece === gesture.piece) rotate(1);
      gesture = null;
    });
  }

  function updateUnitCopy() {
    if (!META) return;
    if (els.boardSub) els.boardSub.textContent = cellLabel();
    if (els.brandUnit) els.brandUnit.textContent = `تتریسِ داده‌های رانت و فساد · ${S.currency === "usd" ? "دلار" : "همت"}`;
  }

  function syncCurrency(force) {
    if (force) S.currency = force;
    else S.currency = S.currency === "usd" ? "hmlt" : "usd";
    const usd = S.currency === "usd";
    els.currency.setAttribute("aria-pressed", String(usd));
    els.currency.querySelector(".btn-label").textContent = usd ? "دلار" : "تومان";
    els.currency.title = usd ? "نمایش به تومان (همت)" : "نمایش به دلار (نرخ روزِ هر خبر)";
    els.currency.setAttribute("aria-label", els.currency.title);
    if (ITEMS.length) applyCurrencyToItems(ITEMS);
    updateUnitCopy();

    if (["play", "pause"].includes(S.state)) {
      reshapePiece();
    }

    if (S.state === "intro") {
      showTitle();
      drawPreview(null);
    } else if (S.state === "over") {
      showSummary();
    }
    if (["intro", "play", "pause", "over"].includes(S.state)) {
      updateStats();
      updateOnboard();
      updatePanels();
      renderScores(S.savedRecord);
    }
    S.dirty = true;
  }

  function syncSound() {
    const on = Sound.toggle();
    els.sound.setAttribute("aria-pressed", String(on));
    els.sound.title = on ? "خاموش کردن صدا" : "روشن کردن صدا";
    els.sound.setAttribute("aria-label", on ? "خاموش کردن صدا" : "روشن کردن صدا");
  }

  function fsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function isFullscreen() {
    return !!fsElement() || els.body.classList.contains("is-faux-fullscreen");
  }

  function syncFullscreen() {
    if (!els.fullscreen) return;
    const on = isFullscreen();
    els.fullscreen.setAttribute("aria-pressed", String(on));
    const label = on ? "خروج از حالت تمام‌صفحه" : "ورود به حالت تمام‌صفحه";
    els.fullscreen.title = label;
    els.fullscreen.setAttribute("aria-label", label);
  }

  function toggleFullscreen() {
    if (!els.fullscreen) return;
    if (fsElement()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      try { exit?.call(document); } catch {}
      return;
    }
    if (els.body.classList.contains("is-faux-fullscreen")) {
      els.body.classList.remove("is-faux-fullscreen");
      syncFullscreen();
      layout();
      return;
    }
    const root = document.documentElement;
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (request) {
      try {
        const result = request.call(root, { navigationUI: "hide" });
        if (result && typeof result.then === "function") {
          result.then(() => {
            syncFullscreen();
            layout();
            setTimeout(layout, 150);
            setTimeout(layout, 400);
          }).catch(() => {
            els.body.classList.add("is-faux-fullscreen");
            syncFullscreen();
            layout();
          });
        } else {
          syncFullscreen();
          layout();
        }
        return;
      } catch {}
    }
    els.body.classList.add("is-faux-fullscreen");
    syncFullscreen();
    layout();
  }

  function bindUi() {
    els.start?.addEventListener("click", () => {
      if (S.state === "play") togglePause();
      else if (S.state === "pause") togglePause(false);
      else if (["intro", "over"].includes(S.state)) newGame();
    });

    els.pause.addEventListener("click", () => {
      if (S.state === "play") togglePause();
      else if (S.state === "pause") togglePause(false);
    });

    els.sound.addEventListener("click", () => {
      Sound.ensure();
      syncSound();
    });

    els.currency.addEventListener("click", () => syncCurrency());

    els.fullscreen?.addEventListener("click", toggleFullscreen);
    ["fullscreenchange", "webkitfullscreenchange"].forEach((type) => {
      document.addEventListener(type, () => {
        if (!fsElement()) els.body.classList.remove("is-faux-fullscreen");
        syncFullscreen();
        layout();
        setTimeout(layout, 150);
        setTimeout(layout, 400);
      });
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && els.body.classList.contains("is-faux-fullscreen")) {
        els.body.classList.remove("is-faux-fullscreen");
        syncFullscreen();
        layout();
      }
    });

    els.clearScores.addEventListener("click", () => {
      saveScores([]);
      S.savedRecord = null;
      renderScores();
      toast("رکوردهای این مرورگر پاک شد.");
    });

    bindTouchControls();

    window.addEventListener("resize", () => layout());
    window.addEventListener("orientationchange", () => {
      layout();
      setTimeout(layout, 120);
      setTimeout(layout, 450);
    });
    window.visualViewport?.addEventListener("resize", () => layout());
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(() => layout()).observe(els.wellWrap);
    }

    ["pointerdown", "touchend", "click", "keydown"].forEach((type) => {
      window.addEventListener(type, () => Sound.ensure(), { once: true, capture: true });
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    try {
      const prepared = prepareData(window.RENTRIS_DATA);
      META = prepared.meta;
      CATEGORIES = prepared.categories;
      ITEMS = prepared.items;
      updateUnitCopy();

      document.querySelectorAll(".data-chip, .data-chip-mobile").forEach((el) => {
        el.textContent = `${faNum(ITEMS.length)} بلوک واقعی`;
      });
      buildChart();
      renderDataList();
      renderScores();
      updateStats();
      updateOnboard();
      updatePanels();
      layout();
      bindUi();
      requestAnimationFrame(frame);

      showLoading();
      const fontsReady = document.fonts?.ready || Promise.resolve();
      const timeout = new Promise((resolve) => setTimeout(resolve, 900));
      Promise.race([fontsReady, timeout]).then(() => {
        layout();
        newGame();
        S.dirty = true;
      });
    } catch (error) {
      console.error("[Rentris]", error);
      showError(error);
    }
  }

  boot();
})();
