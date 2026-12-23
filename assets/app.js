/* =========================================================
   数据库原理 · 期末复习刷题
   Vanilla SPA for a small mobile-first practice site
   ========================================================= */

const STORAGE_KEY = "db-review-progress-v1";
const THEME_KEY = "db-review-theme";
const QUEUE_KEY = "db-review-queue-v1";
const BACK_KEY = "db-review-back-v1";
const LAST_KEY = "db-review-last-v1";

const appEl = document.getElementById("app");
const toastEl = document.getElementById("toast");
const lightboxEl = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");

const state = {
  meta: null,
  questions: [],
  byId: new Map(),
  progress: loadProgress(),
  theme: document.documentElement.dataset.theme || "light",
  route: null,
  queue: null,
  currentQuestionId: null,
  listFilters: { type: "all", status: "all", search: "" },
  filteredIds: [],
};

const ICONS = {
  home:
    '<path d="M3.5 10.8 12 3.7l8.5 7.1"/><path d="M5.6 9.4V20h12.8V9.4"/><path d="M9.5 20v-5.4h5V20"/>',
  list:
    '<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4" cy="6.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="17.5" r="1.1" fill="currentColor" stroke="none"/>',
  wrong:
    '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  bookmark:
    '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.5L6 21V4.5Z"/>',
  checkCircle:
    '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.2 2.5 2.5 5.1-5.2"/>',
  check: '<path d="m5 12.5 4.6 4.6L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  sliders:
    '<path d="M4 7h8M17 7h3M4 12h3M12 12h8M4 17h12"/><circle cx="14" cy="7" r="2.1"/><circle cx="9" cy="12" r="2.1"/><circle cx="18" cy="17" r="2.1"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6"/>',
  moon:
    '<path d="M20.5 14.3A8.6 8.6 0 0 1 9.7 3.5a8.6 8.6 0 1 0 10.8 10.8Z"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  chevronLeft: '<path d="m14.5 5-7 7 7 7"/>',
  chevronRight: '<path d="m9.5 5 7 7-7 7"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  eye:
    '<path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff:
    '<path d="m3 3 18 18"/><path d="M10.6 6.1A10.7 10.7 0 0 1 12 6c6 0 9.4 6 9.4 6a17.2 17.2 0 0 1-3.3 4"/><path d="M6.3 6.6A17.6 17.6 0 0 0 2.6 12s3.4 6 9.4 6a10.9 10.9 0 0 0 4.5-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  rotate:
    '<path d="M3.5 12a8.5 8.5 0 0 1 14.6-5.9L21 9"/><path d="M21 4v5h-5"/><path d="M20.5 12a8.5 8.5 0 0 1-14.6 5.9L3 15"/><path d="M3 20v-5h5"/>',
  bookOpen:
    '<path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h6v17H6a2.5 2.5 0 0 0-2.5 2.5Z"/><path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-6v17h6a2.5 2.5 0 0 1 2.5 2.5Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10.5v5"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  external:
    '<path d="M13 5h6v6"/><path d="m19 5-8 8"/><path d="M11 7H6.5A1.5 1.5 0 0 0 5 8.5v9A1.5 1.5 0 0 0 6.5 19h9a1.5 1.5 0 0 0 1.5-1.5V13"/>',
  trash:
    '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="m7 7 1 13h8l1-13"/><path d="M10 11v6M14 11v6"/>',
  pencil:
    '<path d="m4 20 4.2-1 10.9-10.9a2.1 2.1 0 0 0-3-3L5.2 16 4 20Z"/><path d="m14.5 6.5 3 3"/>',
  image:
    '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4.5 17 4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5"/>',
  clock:
    '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/>',
};

function icon(name, extraClass = "") {
  const body = ICONS[name] || ICONS.info;
  const cls = `icon${extraClass ? " " + extraClass : ""}`;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

function clampPercent(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function truncate(str, max = 96) {
  const s = String(str || "").trim();
  if (s.length <= max) return s;
  return s.slice(0, max).trimEnd() + "…";
}

function shuffleArray(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Persistence ---------- */

function defaultProgress() {
  return { answers: {}, bookmarks: {}, mastered: {} };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      answers: parsed && typeof parsed.answers === "object" && parsed.answers ? parsed.answers : {},
      bookmarks: parsed && typeof parsed.bookmarks === "object" && parsed.bookmarks ? parsed.bookmarks : {},
      mastered: parsed && typeof parsed.mastered === "object" && parsed.mastered ? parsed.mastered : {},
    };
  } catch (err) {
    return defaultProgress();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch (err) {
    /* storage can be unavailable in private mode */
  }
}

function getAttempt(id) {
  const attempt = state.progress.answers[id];
  return attempt && typeof attempt === "object" ? attempt : null;
}

function isSubmitted(id) {
  const attempt = getAttempt(id);
  return !!(attempt && attempt.submitted);
}

/* ---------- Scoring ---------- */

function normalizeAnswer(value) {
  return String(value ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[−–—]/g, "-")
    .replace(/[、]/g, ",")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function isEmptyResponse(q, response) {
  if (q.type === "fill") {
    return !Array.isArray(response) || !response.some((v) => String(v ?? "").trim());
  }
  return !response;
}

function gradeQuestion(q, attempt = getAttempt(q.id)) {
  if (!attempt || !attempt.submitted) return null;
  const response = attempt.response;
  if (q.type === "fill") {
    const values = Array.isArray(response) ? response : [];
    const perBlank = q.blanks.map(
      (blank, i) => normalizeAnswer(values[i]) === normalizeAnswer(blank.answer)
    );
    const score = perBlank.reduce((sum, ok, i) => sum + (ok ? q.blanks[i].score : 0), 0);
    const maxScore = q.blanks.reduce((sum, b) => sum + b.score, 0);
    return {
      correct: score === maxScore,
      partial: score > 0 && score < maxScore,
      score,
      maxScore,
      perBlank,
    };
  }
  const correct = String(response) === String(q.answer);
  return {
    correct,
    partial: false,
    score: correct ? q.score : 0,
    maxScore: q.score,
    perBlank: null,
  };
}

function getStats() {
  const total = state.questions.length;
  let answered = 0;
  let correct = 0;
  let mastered = 0;
  let bookmarked = 0;
  for (const q of state.questions) {
    const attempt = getAttempt(q.id);
    if (attempt && attempt.submitted) {
      answered++;
      const grade = gradeQuestion(q, attempt);
      if (grade && grade.correct) correct++;
    }
    if (state.progress.mastered[q.id]) mastered++;
    if (state.progress.bookmarks[q.id]) bookmarked++;
  }
  return {
    total,
    answered,
    correct,
    wrong: answered - correct,
    mastered,
    bookmarked,
    accuracy: answered ? Math.round((correct / answered) * 100) : 0,
    answeredPct: total ? Math.round((answered / total) * 100) : 0,
  };
}

function typeStats(type) {
  const list = state.questions.filter((q) => q.type === type);
  const answered = list.filter((q) => isSubmitted(q.id)).length;
  return {
    total: list.length,
    answered,
    pct: list.length ? Math.round((answered / list.length) * 100) : 0,
  };
}

function getTypeMeta(type) {
  switch (type) {
    case "tf":
      return { label: "判断题", short: "判断", char: "判", iconClass: "tf" };
    case "mcq":
      return { label: "单选题", short: "单选", char: "选", iconClass: "mcq" };
    case "fill":
      return { label: "填空题", short: "填空", char: "填", iconClass: "fill" };
    default:
      return { label: "", short: "", char: "题", iconClass: "tf" };
  }
}

/* ---------- Queue / navigation ---------- */

function readQueue() {
  try {
    const raw = sessionStorage.getItem(QUEUE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.ids) || parsed.ids.length === 0) return null;
    const ids = parsed.ids.filter((id) => state.byId.has(id));
    if (!ids.length) return null;
    return { ids, label: typeof parsed.label === "string" ? parsed.label : "题库" };
  } catch (err) {
    return null;
  }
}

function writeQueue(queue) {
  state.queue = queue;
  try {
    sessionStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (err) {
    /* ignore */
  }
}

function setQueue(ids, label = "题库") {
  const unique = [];
  const seen = new Set();
  for (const id of ids || []) {
    if (state.byId.has(id) && !seen.has(id)) {
      seen.add(id);
      unique.push(id);
    }
  }
  writeQueue({ ids: unique.length ? unique : state.questions.map((q) => q.id), label });
  return state.queue;
}

function ensureQueueFor(id) {
  let queue = readQueue();
  if (!queue || !queue.ids.includes(id)) {
    queue = { ids: state.questions.map((q) => q.id), label: "全部题目" };
    writeQueue(queue);
  } else {
    state.queue = queue;
  }
  return queue;
}

function setBackHash(hash) {
  try {
    sessionStorage.setItem(BACK_KEY, hash || "#/");
  } catch (err) {
    /* ignore */
  }
}

function getBackHash() {
  try {
    const back = sessionStorage.getItem(BACK_KEY);
    if (back && !back.startsWith("#/q/")) return back;
  } catch (err) {
    /* ignore */
  }
  return "#/list";
}

function openQuestion(id, { queueIds, label, backHash } = {}) {
  if (!state.byId.has(id)) return;
  if (queueIds) setQueue(queueIds, label || "题库");
  if (backHash) setBackHash(backHash);
  const target = "#/q/" + id;
  if (location.hash === target) {
    renderRoute();
  } else {
    location.hash = target;
  }
}

function parseHash(hash = location.hash) {
  const raw = String(hash || "").replace(/^#/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const segments = pathPart.split("/").filter(Boolean);
  return { path: pathPart || "/", segments, params: new URLSearchParams(queryPart) };
}

function readLastQuestionId() {
  try {
    const id = localStorage.getItem(LAST_KEY);
    return id && state.byId.has(id) ? id : null;
  } catch (err) {
    return null;
  }
}

function rememberLastQuestion(id) {
  try {
    localStorage.setItem(LAST_KEY, id);
  } catch (err) {
    /* ignore */
  }
}

function firstUnanswered(list = state.questions) {
  return list.find((q) => !isSubmitted(q.id)) || null;
}

/* ---------- Theme ---------- */

function applyTheme(theme, persist = true) {
  const next = theme === "dark" ? "dark" : "light";
  state.theme = next;
  document.documentElement.dataset.theme = next;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      /* ignore */
    }
  }
  updateThemeUI();
}

function updateThemeUI() {
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.innerHTML = icon(state.theme === "dark" ? "sun" : "moon");
    btn.setAttribute("aria-label", state.theme === "dark" ? "切换到浅色模式" : "切换到深色模式");
  });
  document.querySelectorAll("[data-action='set-theme']").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.value === state.theme);
  });
}

/* ---------- Small UI helpers ---------- */

let toastTimer = null;
function toast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 1900);
}

function setTitle(prefix) {
  const base = state.meta?.title || "数据库原理 · 期末复习刷题";
  document.title = prefix ? `${prefix} · ${base}` : base;
}

function scrollToResult() {
  const target = document.querySelector(".result-panel");
  if (!target) return;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
}

function updateTopbarShadow() {
  document.querySelectorAll(".topbar").forEach((el) => {
    el.classList.toggle("is-scrolled", window.scrollY > 4);
  });
}

function typeBadgeClass(type) {
  return type === "mcq" ? "mcq" : type === "fill" ? "fill" : "tf";
}

/* ---------- Shared chrome ---------- */

function renderTopbar({ active = "" } = {}) {
  return `
  <header class="topbar">
    <div class="container topbar-inner">
      <a class="brand" href="#/" aria-label="返回首页">
        <span class="brand-mark">数</span>
        <span class="brand-text">
          <strong>数据库原理</strong>
          <small>期末复习刷题</small>
        </span>
      </a>
      <div class="top-actions">
        <button class="icon-btn" type="button" data-action="theme" data-theme-toggle aria-label="切换主题">${icon(state.theme === "dark" ? "sun" : "moon")}</button>
        <a class="icon-btn${active === "settings" ? " is-active" : ""}" href="#/settings" aria-label="设置与说明">${icon("sliders")}</a>
      </div>
    </div>
  </header>`;
}

function bottomNav(active) {
  const stats = getStats();
  const badge = stats.wrong > 0 ? `<span class="nav-badge">${stats.wrong > 99 ? "99+" : stats.wrong}</span>` : "";
  return `
  <nav class="bottom-nav" aria-label="主导航">
    <div class="bottom-nav-inner container">
      <a class="nav-item${active === "home" ? " is-active" : ""}" data-nav="home" href="#/">
        ${icon("home")}<span>首页</span>
      </a>
      <a class="nav-item${active === "list" ? " is-active" : ""}" data-nav="list" href="#/list">
        ${icon("list")}<span>题库</span>
      </a>
      <a class="nav-item${active === "wrong" ? " is-active" : ""}" data-nav="wrong" href="#/list?status=wrong">
        ${icon("wrong")}<span>错题</span>${badge}
      </a>
      <a class="nav-item${active === "bookmark" ? " is-active" : ""}" data-nav="bookmark" href="#/list?status=bookmark">
        ${icon("bookmark")}<span>收藏</span>
      </a>
    </div>
  </nav>`;
}

function setBottomNavActive(active) {
  document.querySelectorAll(".nav-item[data-nav]").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.nav === active);
  });
}

/* ---------- Home ---------- */

function renderHome() {
  state.currentQuestionId = null;
  setTitle("");
  const stats = getStats();
  const meta = state.meta;
  const counts = meta?.counts || { tf: 0, mcq: 0, fill: 0 };
  const circumference = 2 * Math.PI * 46;
  const ringOffset = circumference * (1 - stats.answeredPct / 100);

  const typeCards = ["tf", "mcq", "fill"]
    .map((type) => {
      const tm = getTypeMeta(type);
      const s = typeStats(type);
      const count = counts[type] ?? s.total;
      return `
        <button class="type-card" type="button" data-action="start-type" data-type="${type}">
          <span class="type-icon ${tm.iconClass}">${tm.char}</span>
          <span class="type-card-body">
            <span class="type-card-name">${tm.label}</span>
            <span class="type-card-count">${s.answered} / ${count} 已作答</span>
            <span class="type-progress"><span style="width:${s.pct}%"></span></span>
          </span>
          <span class="type-card-arrow">${icon("chevronRight")}</span>
        </button>`;
    })
    .join("");

  appEl.innerHTML = `
    ${renderTopbar()}
    <main class="container page home-page">
      <section class="home-hero">
        <div class="hero-topline">
          <span class="hero-kicker">2026-2027 学年第 1 学期</span>
          <span class="hero-badge">期末复习</span>
        </div>
        <h1>数据库原理<br><span>期末复习刷题</span></h1>
        <p class="hero-sub">判断题 · 单选题 · 填空题，共 ${stats.total} 题，期末复习客观题。</p>
        <div class="hero-tags">
          <span class="hero-tag">${icon("check")} 自动判题</span>
          <span class="hero-tag">${icon("bookOpen")} 错题与收藏</span>
          <span class="hero-tag">${icon("image")} 可离线使用</span>
        </div>
      </section>

      <section class="card progress-card">
        <div class="progress-ring" style="--ring-pct:${stats.answeredPct}">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle class="ring-track" cx="60" cy="60" r="46"></circle>
            <circle class="ring-bar" cx="60" cy="60" r="46" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}"></circle>
          </svg>
          <div class="progress-ring-label">
            <strong>${stats.answeredPct}%</strong>
            <span>已作答</span>
          </div>
        </div>
        <div class="progress-main">
          <h2>${stats.answered === 0 ? "开始第一题吧" : stats.answered === stats.total ? "全部刷完啦" : "继续加油"}</h2>
          <p>已作答 ${stats.answered} / ${stats.total} 题${stats.answered ? `，正确率 ${stats.accuracy}%` : "，先做几题热热身"}</p>
          <div class="mini-stats">
            <span class="mini-stat">正确率 <strong>${stats.accuracy}%</strong></span>
            <span class="mini-stat">错题 <strong>${stats.wrong}</strong></span>
            <span class="mini-stat">掌握 <strong>${stats.mastered}</strong></span>
            <span class="mini-stat">收藏 <strong>${stats.bookmarked}</strong></span>
          </div>
          <div class="progress-actions">
            <button class="btn btn-primary" type="button" data-action="continue">继续刷题 ${icon("arrowRight")}</button>
            <button class="btn btn-ghost" type="button" data-action="random">随机一题</button>
          </div>
        </div>
      </section>

      <div class="section-heading">
        <h2>按题型刷题</h2>
        <span>共 ${stats.total} 题</span>
      </div>
      <section class="type-grid" aria-label="按题型刷题">
        ${typeCards}
      </section>

      <p class="home-note">
        ${icon("info")}
        <span>题目来自 PTA《数据库原理-期末复习-客观题部分》，共 406 题。答案含 PTA 标准答案、补充答案与本站新解答，仅供个人复习使用。<a href="#/settings">查看说明</a></span>
      </p>
    </main>
    ${bottomNav("home")}
  `;
  updateTopbarShadow();
  updateThemeUI();
}

/* ---------- List ---------- */

function listScopeLabel() {
  const { type, status, search } = state.listFilters;
  if (status === "wrong") return "错题本";
  if (status === "bookmark") return "收藏";
  if (status === "mastered") return "已掌握";
  if (status === "unanswered") return "未做";
  if (status === "done") return "已做";
  if (type !== "all") return getTypeMeta(type).label;
  if (search) return "搜索结果";
  return "题库";
}

function listNavActive() {
  if (state.listFilters.status === "wrong") return "wrong";
  if (state.listFilters.status === "bookmark") return "bookmark";
  return "list";
}

function initListFiltersFromParams(params) {
  const type = params.get("type");
  const status = params.get("status");
  state.listFilters = {
    type: ["tf", "mcq", "fill"].includes(type) ? type : "all",
    status: ["unanswered", "done", "wrong", "mastered", "bookmark"].includes(status)
      ? status
      : "all",
    search: params.get("q") || "",
  };
}

function listMatches(q) {
  const { type, status, search } = state.listFilters;
  if (type !== "all" && q.type !== type) return false;
  if (status !== "all") {
    const attempt = getAttempt(q.id);
    const submitted = !!(attempt && attempt.submitted);
    if (status === "unanswered" && submitted) return false;
    if (status === "done" && !submitted) return false;
    if (status === "wrong") {
      if (!submitted) return false;
      const grade = gradeQuestion(q, attempt);
      if (grade && grade.correct) return false;
    }
    if (status === "mastered" && !state.progress.mastered[q.id]) return false;
    if (status === "bookmark" && !state.progress.bookmarks[q.id]) return false;
  }
  if (search) {
    const haystack = `${q.label} ${q.title} ${q.plainText} ${q.typeLabel}`.toLowerCase();
    if (!haystack.includes(search.toLowerCase())) return false;
  }
  return true;
}

function statusPill(q) {
  const attempt = getAttempt(q.id);
  if (attempt && attempt.submitted) {
    const grade = gradeQuestion(q, attempt);
    if (grade && grade.correct) return `<span class="status-pill correct">${icon("check")}正确</span>`;
    if (grade && grade.partial) return `<span class="status-pill partial">部分正确</span>`;
    return `<span class="status-pill wrong">${icon("x")}错误</span>`;
  }
  const hasDraft =
    attempt &&
    (Array.isArray(attempt.response)
      ? attempt.response.some((v) => String(v ?? "").trim())
      : Boolean(attempt.response));
  return hasDraft ? '<span class="status-pill draft">草稿</span>' : "";
}

function questionRow(q) {
  const bookmarked = !!state.progress.bookmarks[q.id];
  const mastered = !!state.progress.mastered[q.id];
  return `
    <button class="q-row" type="button" data-action="open-question" data-id="${esc(q.id)}">
      <span class="q-row-num">${esc(q.label)}</span>
      <span class="q-row-main">
        <span class="q-row-title">${esc(truncate(q.plainText || q.title, 110))}</span>
        <span class="q-row-meta">
          <span>${esc(q.typeLabel)}</span>
          <span>·</span>
          <span>${q.score} 分</span>
          ${statusPill(q)}
        </span>
      </span>
      <span class="q-row-flags">
        ${mastered ? `<span class="flag-mastered" title="已掌握">${icon("checkCircle")}</span>` : ""}
        ${bookmarked ? `<span class="flag-bookmark" title="已收藏">${icon("bookmark")}</span>` : ""}
        ${icon("chevronRight")}
      </span>
    </button>`;
}

function renderList() {
  state.currentQuestionId = null;
  const { type, status, search } = state.listFilters;
  const typeChips = [
    ["all", "全部", state.meta.counts.tf + state.meta.counts.mcq + state.meta.counts.fill],
    ["tf", "判断", state.meta.counts.tf],
    ["mcq", "单选", state.meta.counts.mcq],
    ["fill", "填空", state.meta.counts.fill],
  ]
    .map(
      ([value, label, count]) => `
        <button class="chip${type === value ? " is-active" : ""}" type="button" data-action="select-type" data-value="${value}">
          ${label}<em>${count}</em>
        </button>`
    )
    .join("");

  const statusChips = [
    ["all", "全部"],
    ["unanswered", "未做"],
    ["done", "已做"],
    ["wrong", "做错"],
    ["mastered", "已掌握"],
    ["bookmark", "收藏"],
  ]
    .map(
      ([value, label]) => `
        <button class="chip${status === value ? " is-active" : ""}" type="button" data-action="select-status" data-value="${value}">
          ${label}
        </button>`
    )
    .join("");

  appEl.innerHTML = `
    ${renderTopbar()}
    <main class="container page list-page">
      <div class="page-heading">
        <div>
          <p class="kicker">题库</p>
          <h1>题目列表</h1>
          <p class="heading-note">客观题（判断题 · 单选题 · 填空题），共 ${state.questions.length} 题</p>
        </div>
      </div>

      <div class="search-bar">
        ${icon("search")}
        <input id="list-search" type="search" inputmode="search" autocomplete="off" placeholder="搜索题干、题号或题型…" data-role="search" value="${esc(search)}" aria-label="搜索题目">
        <button class="search-clear" type="button" data-action="clear-search" aria-label="清空搜索"${search ? "" : " hidden"}>${icon("x")}</button>
      </div>

      <div class="filter-group">
        <div class="filter-label">题型</div>
        <div class="chip-row">${typeChips}</div>
      </div>
      <div class="filter-group">
        <div class="filter-label">状态</div>
        <div class="chip-row">${statusChips}</div>
      </div>

      <div class="list-results" id="list-results"></div>
    </main>
    ${bottomNav(listNavActive())}
  `;
  setTitle("题目列表");
  updateListFilterUI();
  updateListResults();
  updateTopbarShadow();
  updateThemeUI();
}

function updateListFilterUI() {
  const { type, status } = state.listFilters;
  document.querySelectorAll(".chip[data-action='select-type']").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.value === type);
  });
  document.querySelectorAll(".chip[data-action='select-status']").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.value === status);
  });
}

function syncListUrl() {
  const params = new URLSearchParams();
  if (state.listFilters.type !== "all") params.set("type", state.listFilters.type);
  if (state.listFilters.status !== "all") params.set("status", state.listFilters.status);
  if (state.listFilters.search) params.set("q", state.listFilters.search);
  const query = params.toString();
  const next = "#/list" + (query ? "?" + query : "");
  if (location.hash !== next) {
    try {
      history.replaceState(null, "", next);
    } catch (err) {
      /* ignore */
    }
  }
}

function updateListResults() {
  const results = state.questions.filter(listMatches);
  state.filteredIds = results.map((q) => q.id);
  const host = document.getElementById("list-results");
  if (!host) return;
  const hasFilter =
    state.listFilters.type !== "all" ||
    state.listFilters.status !== "all" ||
    Boolean(state.listFilters.search);

  const rows = results.map(questionRow).join("");
  host.innerHTML = `
    <div class="list-head">
      <span>共 <strong>${results.length}</strong> 题</span>
      ${hasFilter ? '<button class="text-btn" type="button" data-action="clear-filters">清除筛选</button>' : ""}
    </div>
    ${
      results.length
        ? `<div class="q-list">${rows}</div>`
        : `<div class="empty-state">
            ${icon("search")}
            <strong>没有找到符合条件的题目</strong>
            <span>换个关键词，或清除筛选后再看看。</span>
            ${hasFilter ? '<button class="btn btn-ghost" type="button" data-action="clear-filters">清除筛选</button>' : ""}
          </div>`
    }
  `;
}

function refreshListUI() {
  updateListFilterUI();
  updateListResults();
  syncListUrl();
  setBottomNavActive(listNavActive());
}

function clearListFilters() {
  state.listFilters = { type: "all", status: "all", search: "" };
  const input = document.getElementById("list-search");
  if (input) input.value = "";
  const clearBtn = document.querySelector(".search-clear");
  if (clearBtn) clearBtn.hidden = true;
  refreshListUI();
}

function clearSearch() {
  state.listFilters.search = "";
  const input = document.getElementById("list-search");
  if (input) {
    input.value = "";
    input.focus();
  }
  const clearBtn = document.querySelector(".search-clear");
  if (clearBtn) clearBtn.hidden = true;
  updateListResults();
  syncListUrl();
}

/* ---------- Practice ---------- */

function answerContent(q) {
  if (q.type === "tf") {
    return `<div class="answer-tf">${q.answer === "TRUE" ? "正确" : "错误"}</div>`;
  }
  if (q.type === "mcq") {
    const idx = "ABCD".indexOf(q.answer);
    return `<div class="answer-choice">
      <span class="answer-letter">${esc(q.answer)}</span>
      <span class="answer-text">${esc(q.choices[idx] || "")}</span>
    </div>`;
  }
  return `<div class="answer-blanks">
    ${q.blanks
      .map(
        (b, i) => `<div class="answer-blank">
          <span class="answer-blank-no">第 ${i + 1} 空</span>
          <span class="answer-blank-val">${esc(b.answer)}</span>
        </div>`
      )
      .join("")}
  </div>`;
}

function renderAnswerPanel(q, show) {
  let sourceBadge;
  if (q.answerSource === "supplement") {
    sourceBadge = '<span class="badge badge-supplement">补充答案</span>';
  } else if (q.answerSource === "solved") {
    sourceBadge = '<span class="badge badge-solved">参考答案</span>';
  } else {
    sourceBadge = '<span class="badge badge-pta">PTA 标准答案</span>';
  }
  return `
    <section class="answer-panel" id="answer-panel"${show ? "" : " hidden"}>
      <div class="answer-head">
        <h3>${icon("bookOpen")}参考答案</h3>
        ${sourceBadge}
      </div>
      <div class="answer-main">${answerContent(q)}</div>
      ${q.supplementNote ? `<p class="answer-note">${esc(q.supplementNote)}</p>` : ""}
    </section>`;
}

function renderResultPanel(grade) {
  let cls = "is-correct";
  let iconName = "check";
  let title = "回答正确";
  let sub = `本题得分 ${grade.score} / ${grade.maxScore}`;
  if (!grade.correct) {
    if (grade.partial) {
      cls = "is-partial";
      iconName = "info";
      title = "部分正确";
      sub = `得分 ${grade.score} / ${grade.maxScore}，继续查漏补缺。`;
    } else {
      cls = "is-wrong";
      iconName = "x";
      title = "回答错误";
      sub = "正确答案见下方参考答案。";
    }
  }
  return `
    <div class="result-panel ${cls}">
      <span class="result-icon">${icon(iconName)}</span>
      <div>
        <strong>${title}</strong>
        <p>${sub}</p>
      </div>
    </div>`;
}

function renderOptions(q, attempt, submitted) {
  if (q.type === "fill") return "";
  const selected = attempt && !Array.isArray(attempt.response) ? attempt.response : null;
  let choices;
  if (q.type === "tf") {
    choices = [
      { value: "TRUE", letter: "T", text: "正确" },
      { value: "FALSE", letter: "F", text: "错误" },
    ];
  } else {
    choices = q.choices.map((text, i) => ({
      value: "ABCD"[i],
      letter: "ABCD"[i],
      text,
    }));
  }
  return `
    <div class="options${q.type === "tf" ? " tf-options" : ""}" role="radiogroup" aria-label="选项">
      ${choices
        .map((c) => {
          const isSelected = selected === c.value;
          let cls = "option";
          if (isSelected) cls += " is-selected";
          if (submitted) {
            if (c.value === q.answer) cls += " is-correct";
            else if (isSelected) cls += " is-wrong";
          }
          let mark = "";
          if (submitted) {
            if (c.value === q.answer) mark = `<span class="option-mark">${icon("check")}</span>`;
            else if (isSelected) mark = `<span class="option-mark">${icon("x")}</span>`;
          }
          return `
            <button class="${cls}" type="button" data-action="option" data-value="${esc(c.value)}" role="radio" aria-checked="${isSelected}"${submitted ? " disabled" : ""}>
              <span class="option-letter">${esc(c.letter)}</span>
              <span class="option-text">${esc(c.text)}</span>
              ${mark}
            </button>`;
        })
        .join("")}
    </div>`;
}

function renderNotFound() {
  state.currentQuestionId = null;
  setTitle("题目不存在");
  appEl.innerHTML = `
    ${renderTopbar()}
    <main class="container page">
      <div class="empty-state" style="margin-top:24px">
        ${icon("search")}
        <strong>没有找到这道题</strong>
        <span>可能是链接有误，或者题库已经更新。</span>
        <a class="btn btn-primary" href="#/list">返回题库</a>
      </div>
    </main>
    ${bottomNav("list")}
  `;
  updateTopbarShadow();
  updateThemeUI();
}

function renderPractice(id) {
  const q = state.byId.get(id);
  if (!q) {
    renderNotFound();
    return;
  }
  state.currentQuestionId = id;
  const queue = ensureQueueFor(id);
  const idx = queue.ids.indexOf(id);
  const attempt = getAttempt(id);
  const submitted = !!(attempt && attempt.submitted);
  const grade = submitted ? gradeQuestion(q, attempt) : null;
  const bookmarked = !!state.progress.bookmarks[id];
  const mastered = !!state.progress.mastered[id];
  const prevId = idx > 0 ? queue.ids[idx - 1] : null;
  const nextId = idx >= 0 && idx < queue.ids.length - 1 ? queue.ids[idx + 1] : null;
  const submitDisabled = isEmptyResponse(q, attempt?.response);
  const showAnswer = submitted;
  const progressPct = queue.ids.length ? ((idx + 1) / queue.ids.length) * 100 : 0;
  const supplementBadge =
    q.answerSource === "supplement" ? '<span class="badge badge-supplement">补充答案</span>' : "";

  rememberLastQuestion(id);
  setTitle(`${q.typeLabel} ${q.label}`);

  appEl.innerHTML = `
    <div class="practice-page">
      <header class="practice-topbar">
        <div class="container practice-topbar-inner">
          <button class="icon-btn" type="button" data-action="back" aria-label="返回">${icon("arrowLeft")}</button>
          <div class="practice-info">
            <div class="practice-info-label">${esc(q.typeLabel)} · ${esc(q.label)}</div>
            <div class="practice-info-position">第 ${idx + 1} / ${queue.ids.length} 题 · ${esc(queue.label)}</div>
          </div>
          <div class="practice-top-actions">
            <button class="icon-btn${bookmarked ? " is-active" : ""}" type="button" data-action="bookmark" aria-label="${bookmarked ? "取消收藏" : "收藏本题"}" aria-pressed="${bookmarked}">${icon("bookmark")}</button>
            <button class="icon-btn${mastered ? " is-active" : ""}" type="button" data-action="master" aria-label="${mastered ? "取消已掌握标记" : "标记为已掌握"}" aria-pressed="${mastered}">${icon("checkCircle")}</button>
          </div>
        </div>
      </header>
      <div class="practice-progress-line"><span style="width:${progressPct}%"></span></div>

      <main class="container practice-body">
        <article class="card question-card">
          <div class="q-meta">
            <span class="type-badge ${typeBadgeClass(q.type)}">${esc(q.typeLabel)}</span>
            <span class="q-label">${esc(q.label)}</span>
            <span class="q-score">${q.score} 分</span>
            ${supplementBadge}
          </div>

          <div class="q-content">${q.contentHtml}</div>

          ${renderOptions(q, attempt, submitted)}
          ${submitted && grade ? renderResultPanel(grade) : ""}
          ${renderAnswerPanel(q, showAnswer)}

          <div class="q-actions">
            ${
              submitted
                ? `<button class="btn btn-ghost" type="button" data-action="retry">${icon("rotate")}重做本题</button>`
                : `<button class="btn btn-ghost" type="button" data-action="show-answer" id="show-answer-btn" aria-expanded="false">${icon("eye")}查看答案</button>
                   <button class="btn btn-primary" type="button" data-action="submit" id="submit-btn"${submitDisabled ? " disabled" : ""}>提交判题</button>`
            }
          </div>
        </article>
      </main>

      <nav class="practice-nav" aria-label="题目导航">
        <div class="container practice-nav-inner">
          <button class="btn btn-ghost" type="button" data-action="prev"${prevId ? "" : " disabled"}>${icon("chevronLeft")}上一题</button>
          <button class="btn ${submitted ? "btn-primary" : "btn-ghost"}" type="button" data-action="next"${nextId ? "" : " disabled"}>下一题${icon("chevronRight")}</button>
        </div>
      </nav>
    </div>
  `;

  hydrateQuestion(q, attempt, submitted, grade);
  updateThemeUI();
}

function hydrateQuestion(q, attempt, submitted, grade) {
  if (q.type === "fill") {
    const response = Array.isArray(attempt?.response) ? attempt.response : [];
    const slots = document.querySelectorAll(".blank-slot");
    slots.forEach((slot) => {
      const i = Number(slot.dataset.blank);
      const input = document.createElement("input");
      input.type = "text";
      input.className = "blank-input";
      input.dataset.blank = String(i);
      input.setAttribute("aria-label", `第 ${i + 1} 空`);
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocapitalize", "off");
      input.setAttribute("spellcheck", "false");
      input.style.setProperty("--len", slot.dataset.len || "4");
      input.value = response[i] ?? "";
      if (submitted) {
        input.disabled = true;
        const ok = grade?.perBlank?.[i];
        input.classList.add(ok ? "is-correct" : "is-wrong");
        if (!ok && !String(input.value).trim()) input.classList.add("is-empty-wrong");
      }
      slot.replaceWith(input);
    });
  }
  refreshSubmitState();
}

function refreshSubmitState() {
  const btn = document.getElementById("submit-btn");
  if (!btn) return;
  const q = state.byId.get(state.currentQuestionId);
  if (!q) return;
  let empty;
  if (q.type === "fill") {
    const values = Array.from(document.querySelectorAll(".blank-input")).map((el) => el.value);
    empty = !values.some((v) => String(v).trim());
  } else {
    const attempt = getAttempt(q.id);
    empty = !(attempt && attempt.response);
  }
  btn.disabled = empty;
}

function saveDraft(id, response) {
  const q = state.byId.get(id);
  if (!q) return;
  const existing = getAttempt(id);
  if (existing && existing.submitted) return;
  if (isEmptyResponse(q, response)) {
    delete state.progress.answers[id];
    saveProgress();
    return;
  }
  state.progress.answers[id] = {
    response,
    submitted: false,
    updatedAt: Date.now(),
  };
  saveProgress();
}

function selectOption(value) {
  const id = state.currentQuestionId;
  const q = state.byId.get(id);
  if (!q) return;
  const existing = getAttempt(id);
  if (existing && existing.submitted) return;
  saveDraft(id, value);
  document.querySelectorAll(".question-card .option").forEach((btn) => {
    const selected = btn.dataset.value === value;
    btn.classList.toggle("is-selected", selected);
    btn.setAttribute("aria-checked", String(selected));
  });
  refreshSubmitState();
}

function handleFillInput(event) {
  const input = event.target.closest(".blank-input");
  if (!input) return;
  const q = state.byId.get(state.currentQuestionId);
  if (!q || q.type !== "fill") return;
  const existing = getAttempt(q.id);
  if (existing && existing.submitted) return;
  const values = Array.from(document.querySelectorAll(".blank-input")).map((el) => el.value);
  saveDraft(q.id, values);
  refreshSubmitState();
}

function submitCurrent() {
  const id = state.currentQuestionId;
  const q = state.byId.get(id);
  if (!q) return;
  const existing = getAttempt(id);
  if (existing && existing.submitted) return;
  let response = existing?.response;
  if (q.type === "fill") {
    response = Array.from(document.querySelectorAll(".blank-input")).map((el) => el.value);
    if (!response.some((v) => String(v).trim())) {
      toast("请至少填写一个空再提交");
      return;
    }
  }
  if (isEmptyResponse(q, response)) {
    toast("请先作答再提交");
    return;
  }
  state.progress.answers[id] = {
    response,
    submitted: true,
    updatedAt: Date.now(),
  };
  saveProgress();
  renderPractice(id);
  scrollToResult();
}

function retryCurrent() {
  const id = state.currentQuestionId;
  if (!id) return;
  delete state.progress.answers[id];
  saveProgress();
  renderPractice(id);
  toast("已重置本题");
}

function toggleBookmark() {
  const id = state.currentQuestionId;
  if (!id) return;
  const next = !state.progress.bookmarks[id];
  if (next) state.progress.bookmarks[id] = true;
  else delete state.progress.bookmarks[id];
  saveProgress();
  const btn = document.querySelector(".practice-top-actions [data-action='bookmark']");
  if (btn) {
    btn.classList.toggle("is-active", next);
    btn.setAttribute("aria-pressed", String(next));
    btn.setAttribute("aria-label", next ? "取消收藏" : "收藏本题");
  }
  toast(next ? "已收藏" : "已取消收藏");
}

function toggleMastered() {
  const id = state.currentQuestionId;
  if (!id) return;
  const next = !state.progress.mastered[id];
  if (next) state.progress.mastered[id] = true;
  else delete state.progress.mastered[id];
  saveProgress();
  const btn = document.querySelector(".practice-top-actions [data-action='master']");
  if (btn) {
    btn.classList.toggle("is-active", next);
    btn.setAttribute("aria-pressed", String(next));
    btn.setAttribute("aria-label", next ? "取消已掌握标记" : "标记为已掌握");
    if (next) btn.innerHTML = icon("checkCircle");
  }
  toast(next ? "已标记为掌握" : "已取消掌握标记");
}

function navigateRelative(direction) {
  const id = state.currentQuestionId;
  if (!id) return;
  const queue = ensureQueueFor(id);
  const idx = queue.ids.indexOf(id);
  if (idx < 0) return;
  const target = queue.ids[idx + direction];
  if (!target) return;
  location.hash = "#/q/" + target;
}

function toggleAnswerPanel(button) {
  const panel = document.getElementById("answer-panel");
  if (!panel || !button) return;
  const isHidden = panel.hasAttribute("hidden");
  if (isHidden) panel.removeAttribute("hidden");
  else panel.setAttribute("hidden", "");
  button.setAttribute("aria-expanded", String(isHidden));
  button.innerHTML = `${icon(isHidden ? "eyeOff" : "eye")}${isHidden ? "隐藏答案" : "查看答案"}`;
}

/* ---------- Actions from home ---------- */

function startContinue() {
  const target = firstUnanswered() || state.byId.get(readLastQuestionId()) || state.questions[0];
  if (!target) return;
  openQuestion(target.id, {
    queueIds: state.questions.map((q) => q.id),
    label: "全部题目",
    backHash: location.hash || "#/",
  });
}

function startRandom() {
  if (!state.questions.length) return;
  const shuffled = shuffleArray(state.questions.map((q) => q.id));
  openQuestion(shuffled[0], {
    queueIds: shuffled,
    label: "随机练习",
    backHash: location.hash || "#/",
  });
}

function startType(type) {
  const list = state.questions.filter((q) => q.type === type);
  if (!list.length) return;
  const last = readLastQuestionId();
  const lastInType = last ? list.find((q) => q.id === last) : null;
  const target = firstUnanswered(list) || lastInType || list[0];
  openQuestion(target.id, {
    queueIds: list.map((q) => q.id),
    label: getTypeMeta(type).label,
    backHash: location.hash || "#/",
  });
}

function openFromList(id) {
  const ids = state.filteredIds.length ? state.filteredIds : state.questions.map((q) => q.id);
  openQuestion(id, {
    queueIds: ids,
    label: listScopeLabel(),
    backHash: location.hash || "#/list",
  });
}

/* ---------- Settings ---------- */

function renderSettings() {
  state.currentQuestionId = null;
  setTitle("设置与说明");
  const counts = state.meta.counts;
  const byType = (type) => {
    const list = state.questions.filter((q) => q.type === type);
    return {
      total: list.length,
      pta: list.filter((q) => q.answerSource === "pta").length,
      supplement: list.filter((q) => q.answerSource === "supplement").length,
      solved: list.filter((q) => q.answerSource === "solved").length,
    };
  };
  const tf = byType("tf");
  const mcq = byType("mcq");
  const fill = byType("fill");
  const solvedTotal = state.questions.filter((q) => q.answerSource === "solved").length;
  const supplementTotal = state.questions.filter((q) => q.answerSource === "supplement").length;
  const ptaTotal = state.questions.filter((q) => q.answerSource === "pta").length;

  appEl.innerHTML = `
    ${renderTopbar({ active: "settings" })}
    <main class="container page">
      <div class="page-heading">
        <div>
          <p class="kicker">关于</p>
          <h1>设置与说明</h1>
          <p class="heading-note">这是一个为自己做的期末复习刷题站</p>
        </div>
      </div>

      <section class="card settings-card">
        <h2>内容来源</h2>
        <p>题目来自 PTA 题集《数据库原理-期末复习-客观题部分(72学时)》，共 ${state.questions.length} 题：判断题 ${counts.tf}、单选题 ${counts.mcq}、填空题 ${counts.fill}。</p>
        <ul class="source-list">
          <li><span>判断题</span><strong>${tf.total} 题</strong><small>PTA 标准答案 ${tf.pta} · 补充答案 ${tf.supplement} · 本站新解答 ${tf.solved}</small></li>
          <li><span>单选题</span><strong>${mcq.total} 题</strong><small>PTA 标准答案 ${mcq.pta} · 本站新解答 ${mcq.solved}</small></li>
          <li><span>填空题</span><strong>${fill.total} 题</strong><small>PTA 标准答案 ${fill.pta} · 本站新解答 ${fill.solved}</small></li>
        </ul>
        <p>PTA 对这套题未公开答案；本站 ${ptaTotal} 题沿用 PTA 标准答案，${supplementTotal} 道判断题参考公开题库补充，${solvedTotal} 道新增题由本站解答（其中 4 道补全 E-R 图按公开题库整理）。答案仅供复习参考。</p>
        <div class="settings-actions">
          <a class="btn btn-ghost" href="${esc(state.meta.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看 PTA 原始题目集 ${icon("external")}</a>
        </div>
      </section>

      <section class="card settings-card">
        <h2>外观</h2>
        <div class="segmented" role="group" aria-label="主题">
          <button class="seg-btn${state.theme === "light" ? " is-active" : ""}" type="button" data-action="set-theme" data-value="light">浅色</button>
          <button class="seg-btn${state.theme === "dark" ? " is-active" : ""}" type="button" data-action="set-theme" data-value="dark">深色</button>
        </div>
        <p style="margin-top:10px">首次打开后可以添加到手机主屏幕，像 App 一样使用；题目和图片会缓存到本地，断网也能继续刷题。</p>
      </section>

      <section class="card settings-card">
        <h2>进度数据</h2>
        <p>答题记录、收藏和“已掌握”标记只保存在当前浏览器本地，不会上传到服务器。换设备或清除浏览器数据后会丢失。</p>
        <div class="settings-actions">
          <button class="btn btn-danger" type="button" data-action="reset-progress">${icon("trash")}清除全部进度</button>
        </div>
      </section>

      <p class="settings-footer">题目与答案版权归原出题方及 PTA 所有，仅供个人复习交流使用。</p>
    </main>
    ${bottomNav("")}
  `;
  updateTopbarShadow();
  updateThemeUI();
}

function resetProgress() {
  const ok = window.confirm("确定清除全部作答进度、收藏和已掌握标记吗？此操作不可撤销。");
  if (!ok) return;
  state.progress = defaultProgress();
  saveProgress();
  try {
    localStorage.removeItem(LAST_KEY);
  } catch (err) {
    /* ignore */
  }
  toast("已清除全部进度");
  renderRoute();
}

/* ---------- Routing ---------- */

function renderRoute() {
  if (!state.questions.length) return;
  const route = parseHash();
  state.route = route;
  const [first, second] = route.segments;

  if (first === "q" && second) {
    renderPractice(second);
  } else if (first === "list") {
    initListFiltersFromParams(route.params);
    renderList();
  } else if (first === "settings") {
    renderSettings();
  } else {
    renderHome();
  }
  window.scrollTo(0, 0);
  updateTopbarShadow();
}

function renderError(message) {
  appEl.innerHTML = `
    <div class="container">
      <div class="error-screen">
        <div class="error-icon">${icon("info")}</div>
        <h2>题库加载失败</h2>
        <p>${esc(message || "请检查网络后重试。")}</p>
        <button class="btn btn-primary" type="button" data-action="reload">${icon("rotate")}重新加载</button>
      </div>
    </div>
  `;
}

/* ---------- Events ---------- */

function handleClick(event) {
  const image = event.target.closest(".q-image");
  if (image) {
    openLightbox(image.currentSrc || image.src, image.alt);
    return;
  }

  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    case "theme":
      applyTheme(state.theme === "dark" ? "light" : "dark");
      break;
    case "set-theme":
      applyTheme(el.dataset.value);
      break;
    case "continue":
      startContinue();
      break;
    case "random":
      startRandom();
      break;
    case "start-type":
      startType(el.dataset.type);
      break;
    case "open-question":
      openFromList(el.dataset.id);
      break;
    case "select-type":
      state.listFilters.type = el.dataset.value;
      refreshListUI();
      break;
    case "select-status":
      state.listFilters.status = el.dataset.value;
      refreshListUI();
      break;
    case "clear-filters":
      clearListFilters();
      break;
    case "clear-search":
      clearSearch();
      break;
    case "back":
      location.hash = getBackHash();
      break;
    case "prev":
      navigateRelative(-1);
      break;
    case "next":
      navigateRelative(1);
      break;
    case "option":
      selectOption(el.dataset.value);
      break;
    case "submit":
      submitCurrent();
      break;
    case "retry":
      retryCurrent();
      break;
    case "show-answer":
      toggleAnswerPanel(el);
      break;
    case "bookmark":
      toggleBookmark();
      break;
    case "master":
      toggleMastered();
      break;
    case "reset-progress":
      resetProgress();
      break;
    case "reload":
      window.location.reload();
      break;
    case "close-lightbox":
      closeLightbox();
      break;
    default:
      break;
  }
}

function handleInput(event) {
  const target = event.target;
  if (target.matches('[data-role="search"]')) {
    state.listFilters.search = target.value;
    const clearBtn = document.querySelector(".search-clear");
    if (clearBtn) clearBtn.hidden = !target.value;
    const results = document.getElementById("list-results");
    if (results) updateListResults();
    syncListUrl();
    return;
  }
  if (target.closest(".blank-input")) {
    handleFillInput(event);
  }
}

function handleKeydown(event) {
  if (event.key === "Escape") {
    closeLightbox();
  }
}

function handleScroll() {
  updateTopbarShadow();
}

function openLightbox(src, alt) {
  if (!lightboxEl || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = alt || "题目图片";
  lightboxEl.hidden = false;
  document.body.classList.add("no-scroll");
  const closeBtn = lightboxEl.querySelector(".lightbox-close");
  if (closeBtn) closeBtn.focus();
}

function closeLightbox() {
  if (!lightboxEl || lightboxEl.hidden) return;
  lightboxEl.hidden = true;
  document.body.classList.remove("no-scroll");
}

/* ---------- Boot ---------- */

function pruneProgress() {
  // Remove records for questions that no longer exist so the UI never counts ghosts.
  const valid = new Set(state.questions.map((q) => q.id));
  const answers = {};
  for (const [id, attempt] of Object.entries(state.progress.answers)) {
    if (valid.has(id)) answers[id] = attempt;
  }
  const bookmarks = {};
  for (const id of Object.keys(state.progress.bookmarks)) {
    if (valid.has(id)) bookmarks[id] = true;
  }
  const mastered = {};
  for (const id of Object.keys(state.progress.mastered)) {
    if (valid.has(id)) mastered[id] = true;
  }
  state.progress = { answers, bookmarks, mastered };
  saveProgress();
}

async function init() {
  state.theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  document.addEventListener("click", handleClick);
  document.addEventListener("input", handleInput);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("scroll", handleScroll, { passive: true });

  try {
    const response = await fetch("./data/questions.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data || !Array.isArray(data.questions)) throw new Error("题库数据格式不正确");
    state.meta = data.meta;
    state.questions = data.questions;
    state.byId = new Map(data.questions.map((q) => [q.id, q]));
    state.progress = loadProgress();
    pruneProgress();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    renderRoute();
    updateThemeUI();
  } catch (err) {
    console.error(err);
    renderError(err && err.message ? err.message : "");
  }
}

init();
