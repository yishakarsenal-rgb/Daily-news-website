(() => {
  const STORAGE_THEME = "meridian_theme";
  const STORAGE_SAVED = "meridian_saved_articles";

  const CATEGORY_ACCENTS = {
    main: "#b91c1c",
    sports: "#1d4ed8",
    tech: "#6d28d9",
    github: "#0f172a",
  };

  const CATEGORY_LABELS = {
    main: "Main",
    sports: "Sports",
    tech: "Tech",
    github: "GitHub Top 50",
  };

  const LANG_COLORS = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572a5",
    Rust: "#dea584",
    Go: "#00add8",
    "C++": "#f34b7d",
    Java: "#b07219",
    C: "#555555",
  };

  const state = {
    edition: null,
    activeCategory: "main",
    activeTechPartition: "all",
    activeGithubLang: "All",
    activeGithubSort: "rank",
    searchQuery: "",
    savedArticles: loadSavedArticles(),
    activeModalArticle: null,
  };

  const els = {
    editionDateDisplay: document.getElementById("editionDateDisplay"),
    lastUpdatedDisplay: document.getElementById("lastUpdatedDisplay"),
    liveStatusText: document.getElementById("liveStatusText"),
    categoryTabs: document.getElementById("categoryTabs"),
    footerCatLinks: document.getElementById("footerCatLinks"),
    tickerTrack: document.getElementById("tickerTrack"),
    loadingState: document.getElementById("loadingState"),
    newsContainer: document.getElementById("newsContainer"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    refreshBtn: document.getElementById("refreshBtn"),
    sourcesBtn: document.getElementById("sourcesBtn"),
    savedBtn: document.getElementById("savedBtn"),
    savedCount: document.getElementById("savedCount"),
    themeToggle: document.getElementById("themeToggle"),
    brandHomeLink: document.getElementById("brandHomeLink"),
    footerYear: document.getElementById("footerYear"),
    footerScheduleInfo: document.getElementById("footerScheduleInfo"),
    articleModal: document.getElementById("articleModal"),
    closeArticleModal: document.getElementById("closeArticleModal"),
    modalCategory: document.getElementById("modalCategory"),
    modalSource: document.getElementById("modalSource"),
    modalTitle: document.getElementById("modalTitle"),
    modalMeta: document.getElementById("modalMeta"),
    modalMedia: document.getElementById("modalMedia"),
    modalSummary: document.getElementById("modalSummary"),
    modalBody: document.getElementById("modalBody"),
    modalTags: document.getElementById("modalTags"),
    modalExternalWrap: document.getElementById("modalExternalWrap"),
    modalSaveBtn: document.getElementById("modalSaveBtn"),
    modalCopyBtn: document.getElementById("modalCopyBtn"),
    savedDrawer: document.getElementById("savedDrawer"),
    closeSavedDrawer: document.getElementById("closeSavedDrawer"),
    savedList: document.getElementById("savedList"),
    sourcesModal: document.getElementById("sourcesModal"),
    closeSourcesModal: document.getElementById("closeSourcesModal"),
    sourcesBody: document.getElementById("sourcesBody"),
    toast: document.getElementById("toast"),
    backToTopBtn: document.getElementById("backToTopBtn"),
  };

  function loadSavedArticles() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      const parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSavedArticles() {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(state.savedArticles));
    } catch {
      // Ignore storage quota errors
    }
    els.savedCount.textContent = String(state.savedArticles.length);
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRelativeTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "Today";
    const diffMin = Math.max(
      1,
      Math.round((Date.now() - date.getTime()) / 60000),
    );
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  function formatEditionDate(dateStr, timeZone) {
    const parsed = new Date(`${dateStr}T12:00:00Z`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: timeZone || "UTC",
    }).format(parsed);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3000);
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_THEME, next);
  }

  function buildFallbackArtwork(article) {
    const cat = article.originCategory || article.category || "main";
    const palettes = {
      main: ["#7f1d1d", "#dc2626", "#fca5a5"],
      sports: ["#1e3a8a", "#2563eb", "#93c5fd"],
      tech: ["#4c1d95", "#7c3aed", "#c4b5fd"],
    };
    const [c1, c2, c3] = palettes[cat] || palettes.main;
    const label = escapeHtml(CATEGORY_LABELS[cat] || "News");

    return `
      <svg class="editorial-art" viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} editorial illustration">
        <defs>
          <linearGradient id="g-${escapeHtml(article.id)}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="100%" stop-color="${c2}" />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#g-${escapeHtml(article.id)})" />
        <circle cx="540" cy="70" r="130" fill="${c3}" fill-opacity="0.16" />
        <circle cx="110" cy="310" r="150" fill="#ffffff" fill-opacity="0.08" />
        <path d="M0 285 Q180 225 340 275 T640 245 L640 360 L0 360 Z" fill="#000000" fill-opacity="0.18" />
        <text x="36" y="54" fill="#ffffff" fill-opacity="0.88" font-family="Inter, sans-serif" font-size="18" font-weight="700" letter-spacing="3">${label.toUpperCase()}</text>
        <text x="36" y="324" fill="#ffffff" fill-opacity="0.72" font-family="Georgia, serif" font-size="22" font-style="italic">The Daily Meridian Dispatch</text>
      </svg>
    `;
  }

  function renderMedia(article) {
    if (article.imageUrl) {
      return `<img src="${escapeHtml(article.imageUrl)}" alt="${escapeHtml(article.title)}" loading="lazy" onerror="this.parentElement.innerHTML = this.dataset.fallback" data-fallback="${escapeHtml(buildFallbackArtwork(article))}" />`;
    }
    return buildFallbackArtwork(article);
  }

  function isSaved(articleId) {
    return state.savedArticles.some((a) => a.id === articleId);
  }

  function toggleSaveArticle(article) {
    const exists = isSaved(article.id);
    if (exists) {
      state.savedArticles = state.savedArticles.filter(
        (a) => a.id !== article.id,
      );
      showToast("Removed from Saved Stories");
    } else {
      state.savedArticles = [article, ...state.savedArticles];
      showToast("Saved for later reading");
    }
    persistSavedArticles();
    renderActiveView();
    if (
      state.activeModalArticle &&
      state.activeModalArticle.id === article.id
    ) {
      els.modalSaveBtn.textContent = isSaved(article.id) ? "Saved ✓" : "Save";
    }
  }

  function findArticleById(articleId) {
    if (!state.edition) return null;
    for (const items of Object.values(state.edition.categories || {})) {
      const found = items.find((item) => item.id === articleId);
      if (found) return found;
    }
    return state.savedArticles.find((item) => item.id === articleId) || null;
  }

  function renderNavigation() {
    const categories = state.edition?.meta?.categories || [];
    const counts = state.edition?.categories || {};

    els.categoryTabs.innerHTML = categories
      .map((cat) => {
        const activeClass =
          state.activeCategory === cat.id && !state.searchQuery ? "active" : "";
        const count =
          cat.id === "github"
            ? (state.edition?.githubTrending || []).length
            : (counts[cat.id] || []).length;
        return `
        <button type="button"
          class="cat-tab ${activeClass}"
          data-category="${escapeHtml(cat.id)}"
          style="--tab-accent:${escapeHtml(cat.accent)}">
          <span>${escapeHtml(cat.label)}</span>
          <span class="cat-count">${count}</span>
        </button>
      `;
      })
      .join("");

    els.footerCatLinks.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" data-category="${escapeHtml(cat.id)}">${escapeHtml(cat.label)}</button>
    `,
      )
      .join("");
  }

  function renderTicker() {
    const allCats = state.edition?.categories || {};
    const items = ["main", "sports", "tech"].flatMap((catId) =>
      (allCats[catId] || []).slice(0, 3),
    );

    if (items.length === 0) return;

    const tickerHtml = items
      .map((item) => {
        const cat = item.originCategory || item.category;
        return `
        <span class="ticker-item" data-article-id="${escapeHtml(item.id)}">
          <span class="ticker-cat">${escapeHtml(CATEGORY_LABELS[cat] || cat)}</span>
          <span>${escapeHtml(item.title)}</span>
        </span>
      `;
      })
      .join("");

    els.tickerTrack.innerHTML = tickerHtml + tickerHtml;
  }

  function renderCard(article) {
    const cat = article.originCategory || article.category;
    const saved = isSaved(article.id);
    const partBadge = article.techPartitionLabel
      ? `<span class="partition-badge">${escapeHtml(article.techPartitionLabel)}</span>`
      : "";
    return `
      <article class="news-card" data-article-id="${escapeHtml(article.id)}">
        <div class="card-media">${renderMedia(article)}</div>
        <div class="card-body">
          <div class="kicker-row">
            <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap">
              <span class="category-tag" data-cat="${escapeHtml(cat)}">${escapeHtml(CATEGORY_LABELS[cat] || cat)}</span>
              ${partBadge}
            </div>
            <span class="source-pill">${escapeHtml(article.source)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(article.title)}</h3>
          <p class="card-summary">${escapeHtml(article.summary)}</p>
          <div class="card-footer">
            <span>${formatRelativeTime(article.publishedAt)} · ${article.readMinutes || 3} min read</span>
            <button type="button"
              class="bookmark-btn ${saved ? "saved" : ""}"
              data-save-id="${escapeHtml(article.id)}"
              aria-label="${saved ? "Remove bookmark" : "Save story"}"
              title="${saved ? "Remove bookmark" : "Save story"}">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderMainFrontPage() {
    const categoriesMap = state.edition.categories || {};
    const mainArticles = categoriesMap.main || [];
    const lead = mainArticles[0];
    const secondary = mainArticles.slice(1, 4);
    const wireItems = mainArticles.slice(1, 7);

    const leadCat = lead ? lead.originCategory || lead.category : "main";
    const heroHtml = lead
      ? `
      <section class="hero-grid">
        <article class="hero-card" data-article-id="${escapeHtml(lead.id)}">
          <div class="hero-media">${renderMedia(lead)}</div>
          <div class="hero-body">
            <div class="kicker-row">
              <span class="category-tag" data-cat="${escapeHtml(leadCat)}">Lead Story · ${escapeHtml(CATEGORY_LABELS[leadCat] || leadCat)}</span>
              <span class="source-pill">${escapeHtml(lead.source)} · ${formatRelativeTime(lead.publishedAt)}</span>
            </div>
            <h1 class="hero-title">${escapeHtml(lead.title)}</h1>
            <p class="hero-summary">${escapeHtml(lead.summary)}</p>
            <div class="card-footer">
              <span>By ${escapeHtml(lead.author || lead.source)} · ${lead.readMinutes || 4} min read</span>
              <button type="button" class="bookmark-btn ${isSaved(lead.id) ? "saved" : ""}" data-save-id="${escapeHtml(lead.id)}" aria-label="Save lead story">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
            </div>
          </div>
        </article>

        <aside class="wire-panel">
          <div class="wire-header">
            <h3>Latest Daily Wire</h3>
            <span class="source-pill">${state.edition.meta.editionDate}</span>
          </div>
          <div class="wire-list">
            ${wireItems
              .map((item) => {
                const cat = item.originCategory || item.category;
                return `
                <div class="wire-item" data-article-id="${escapeHtml(item.id)}">
                  <div class="wire-item-meta">
                    <span class="category-tag" data-cat="${escapeHtml(cat)}">${escapeHtml(CATEGORY_LABELS[cat] || cat)}</span>
                    <span>${formatRelativeTime(item.publishedAt)}</span>
                  </div>
                  <h4 class="wire-item-title">${escapeHtml(item.title)}</h4>
                </div>
              `;
              })
              .join("")}
          </div>
        </aside>
      </section>
    `
      : "";

    const secondaryHtml = secondary.length
      ? `
      <section>
        <div class="section-header">
          <div>
            <h2>Top Front-Page Dispatches</h2>
            <p class="section-desc">Key stories shaping today's Main edition</p>
          </div>
        </div>
        <div class="cards-grid">
          ${secondary.map(renderCard).join("")}
        </div>
      </section>
    `
      : "";

    const spotlightSections = ["sports", "tech"]
      .map((catId) => {
        const catInfo = state.edition.meta.categories.find(
          (c) => c.id === catId,
        );
        const articles = (categoriesMap[catId] || []).slice(0, 3);
        if (!articles.length || !catInfo) return "";
        return `
        <section>
          <div class="section-header" style="border-bottom-color:${escapeHtml(catInfo.accent)}">
            <div>
              <h2>${escapeHtml(catInfo.label)}</h2>
              <p class="section-desc">${escapeHtml(catInfo.description)}</p>
            </div>
            <button type="button" class="view-all-btn" data-category="${escapeHtml(catId)}">View all ${escapeHtml(catInfo.label)} &rarr;</button>
          </div>
          <div class="cards-grid">
            ${articles.map(renderCard).join("")}
          </div>
        </section>
      `;
      })
      .join("");

    const githubTop4 = (state.edition.githubTrending || []).slice(0, 4);
    const githubSpotlightHtml = githubTop4.length
      ? `
      <section>
        <div class="section-header" style="border-bottom-color:#0f172a">
          <div>
            <h2>GitHub Daily Top 50</h2>
            <p class="section-desc">Fastest-growing open-source repositories trending on GitHub today</p>
          </div>
          <button type="button" class="view-all-btn" data-category="github">View all 50 Repos &rarr;</button>
        </div>
        <div class="github-grid">
          ${githubTop4.map(renderRepoCard).join("")}
        </div>
      </section>
    `
      : "";

    return heroHtml + secondaryHtml + spotlightSections + githubSpotlightHtml;
  }

  function formatCompactCount(num) {
    const n = Number(num) || 0;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}m`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
  }

  function renderRepoCard(repo) {
    const rankClass = repo.rank <= 3 ? `top-${repo.rank}` : "";
    const dotColor = LANG_COLORS[repo.language] || "#64748b";
    const todayPill =
      repo.starsToday > 0
        ? `<span class="repo-today-pill">+${repo.starsToday.toLocaleString()} today</span>`
        : "";

    return `
      <article class="repo-card">
        <div class="repo-card-top">
          <div class="repo-title-wrap">
            <span class="repo-rank ${rankClass}">#${repo.rank}</span>
            <a class="repo-name" href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repo.fullName)}</a>
          </div>
          ${todayPill}
        </div>
        <p class="repo-desc">${escapeHtml(repo.description)}</p>
        <div class="repo-meta">
          <span class="repo-lang"><span class="lang-dot" style="background:${escapeHtml(dotColor)}"></span>${escapeHtml(repo.language || "Other")}</span>
          <span>&#9733; ${formatCompactCount(repo.stars)} stars</span>
          <span>&#9741; ${formatCompactCount(repo.forks)} forks</span>
          <a href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer" style="margin-left:auto;font-weight:600">Open Repo &#8599;</a>
        </div>
      </article>
    `;
  }

  function renderGithubTrendingPage() {
    const catInfo = state.edition.meta.categories.find(
      (c) => c.id === "github",
    );
    const repos = state.edition.githubTrending || [];
    const modeLabel =
      state.edition.githubTrendingMode === "live-trending"
        ? "Live GitHub Daily Trending"
        : state.edition.githubTrendingMode === "live-search"
          ? "Live GitHub Top Active"
          : "Curated Top 50";

    const languages = [
      "All",
      ...new Set(repos.map((r) => r.language).filter(Boolean)),
    ];
    let filtered =
      state.activeGithubLang === "All"
        ? [...repos]
        : repos.filter((r) => r.language === state.activeGithubLang);

    if (state.activeGithubSort === "stars") {
      filtered.sort((a, b) => (b.stars || 0) - (a.stars || 0));
    } else if (state.activeGithubSort === "today") {
      filtered.sort(
        (a, b) => (b.starsToday || 0) - (a.starsToday || 0) || a.rank - b.rank,
      );
    } else {
      filtered.sort((a, b) => a.rank - b.rank);
    }

    const banner = `
      <section class="category-banner" style="--cat-accent:#0f172a">
        <div>
          <h1>${escapeHtml(catInfo?.headline || "Daily Trending Top 50 GitHub Repositories")}</h1>
          <p>${escapeHtml(catInfo?.description || "")}</p>
        </div>
        <div class="banner-stats">
          <span class="stat-chip">${filtered.length} of ${repos.length} Repositories</span>
          <span class="stat-chip">${escapeHtml(modeLabel)}</span>
        </div>
      </section>
      <div class="github-controls-row">
        <div class="github-filter-bar" role="group" aria-label="Filter repositories by language">
          ${languages
            .map(
              (lang) => `
            <button type="button" class="lang-filter-btn ${state.activeGithubLang === lang ? "active" : ""}" data-gh-lang="${escapeHtml(lang)}">${escapeHtml(lang)}</button>
          `,
            )
            .join("")}
        </div>
        <label class="sr-only" for="githubSortSelect">Sort repositories</label>
        <select id="githubSortSelect" class="sort-select" aria-label="Sort repositories">
          <option value="rank" ${state.activeGithubSort === "rank" ? "selected" : ""}>Sort: Trending Rank (#1–50)</option>
          <option value="stars" ${state.activeGithubSort === "stars" ? "selected" : ""}>Sort: Most Stars</option>
          <option value="today" ${state.activeGithubSort === "today" ? "selected" : ""}>Sort: Stars Today</option>
        </select>
      </div>
    `;

    return `${banner}<div class="github-grid">${filtered.map(renderRepoCard).join("")}</div>`;
  }

  function renderTechPage() {
    const catInfo = state.edition.meta.categories.find((c) => c.id === "tech");
    const partitions = state.edition.meta.techPartitions || [];
    const techMap = state.edition.techPartitions || {};
    const allTech = state.edition.categories.tech || [];
    const liveCount = allTech.filter((a) => a.isLive).length;

    const filterPills = `
      <div class="github-filter-bar" role="group" aria-label="Filter Tech by topic">
        <button type="button" class="lang-filter-btn ${state.activeTechPartition === "all" ? "active" : ""}" data-tech-part="all">
          All Tech (${allTech.length})
        </button>
        ${partitions
          .map((part) => {
            const count = (techMap[part.id] || []).length;
            return `
            <button type="button" class="lang-filter-btn ${state.activeTechPartition === part.id ? "active" : ""}" data-tech-part="${escapeHtml(part.id)}">
              ${escapeHtml(part.label)} (${count})
            </button>
          `;
          })
          .join("")}
      </div>
    `;

    const banner = `
      <section class="category-banner" style="--cat-accent:#6d28d9">
        <div>
          <h1>${escapeHtml(catInfo?.headline || "Technology, AI & Cybersecurity")}</h1>
          <p>${escapeHtml(catInfo?.description || "")}</p>
        </div>
        <div class="banner-stats">
          <span class="stat-chip">15 Stories per Partition</span>
          <span class="stat-chip">${liveCount > 0 ? `${liveCount} Live Wire` : "Curated Daily Edition"}</span>
        </div>
      </section>
      ${filterPills}
    `;

    if (state.activeTechPartition !== "all") {
      const partInfo = partitions.find(
        (p) => p.id === state.activeTechPartition,
      );
      const articles = techMap[state.activeTechPartition] || [];
      return `
        ${banner}
        <div class="section-header" style="border-bottom-color:#6d28d9">
          <div>
            <h2>${escapeHtml(partInfo?.label || state.activeTechPartition)}</h2>
            <p class="section-desc">Showing all ${articles.length} stories in this Tech partition</p>
          </div>
          <button type="button" class="view-all-btn" data-tech-part="all">Show All Partitions</button>
        </div>
        <div class="cards-grid">${articles.map(renderCard).join("")}</div>
      `;
    }

    const partitionedSections = partitions
      .map((part) => {
        const articles = techMap[part.id] || [];
        if (!articles.length) return "";
        return `
        <section>
          <div class="section-header" style="border-bottom-color:#6d28d9">
            <div>
              <h2>${escapeHtml(part.label)}</h2>
              <p class="section-desc">Top dispatches from today's ${articles.length}-story ${escapeHtml(part.label)} briefing</p>
            </div>
            <button type="button" class="view-all-btn" data-tech-part="${escapeHtml(part.id)}">View all ${articles.length} &rarr;</button>
          </div>
          <div class="cards-grid">
            ${articles.slice(0, 6).map(renderCard).join("")}
          </div>
        </section>
      `;
      })
      .join("");

    return `${banner}${partitionedSections}`;
  }

  function renderCategoryPage(catId) {
    const catInfo = state.edition.meta.categories.find((c) => c.id === catId);
    const articles = state.edition.categories[catId] || [];
    const liveCount = articles.filter((a) => a.isLive).length;

    const banner = `
      <section class="category-banner" style="--cat-accent:${escapeHtml(catInfo?.accent || CATEGORY_ACCENTS[catId])}">
        <div>
          <h1>${escapeHtml(catInfo?.headline || CATEGORY_LABELS[catId])}</h1>
          <p>${escapeHtml(catInfo?.description || "")}</p>
        </div>
        <div class="banner-stats">
          <span class="stat-chip">${articles.length} Stories Today</span>
          <span class="stat-chip">${liveCount > 0 ? `${liveCount} Live Wire` : "Curated Daily Edition"}</span>
        </div>
      </section>
    `;

    if (!articles.length) {
      return `${banner}<div class="empty-state"><h3>No articles available yet</h3><p>Click "Sync Today" above to fetch fresh dispatches.</p></div>`;
    }

    return `${banner}<div class="cards-grid">${articles.map(renderCard).join("")}</div>`;
  }

  function renderSearchView(query) {
    const lower = query.toLowerCase();
    const seen = new Set();
    const matches = [];
    for (const list of Object.values(state.edition.categories || {})) {
      for (const item of list) {
        if (seen.has(item.id)) continue;
        const hay =
          `${item.title} ${item.summary} ${item.source} ${(item.tags || []).join(" ")}`.toLowerCase();
        if (hay.includes(lower)) {
          seen.add(item.id);
          matches.push(item);
        }
      }
    }

    const repoMatches = (state.edition.githubTrending || []).filter((repo) => {
      const hay =
        `${repo.fullName} ${repo.description} ${repo.language}`.toLowerCase();
      return hay.includes(lower);
    });

    const totalMatches = matches.length + repoMatches.length;

    return `
      <section class="category-banner" style="--cat-accent:#111827">
        <div>
          <h1>Search Results for "${escapeHtml(query)}"</h1>
          <p>Found ${totalMatches} matching ${totalMatches === 1 ? "result" : "results"} in today's edition.</p>
        </div>
        <button type="button" class="view-all-btn" id="resetSearchViewBtn">Back to ${escapeHtml(CATEGORY_LABELS[state.activeCategory])}</button>
      </section>
      ${matches.length ? `<div class="cards-grid">${matches.map(renderCard).join("")}</div>` : ""}
      ${repoMatches.length ? `<h2 style="font-family:var(--font-serif);margin-bottom:0.85rem">Matching GitHub Trending Repos</h2><div class="github-grid">${repoMatches.map(renderRepoCard).join("")}</div>` : ""}
      ${!totalMatches ? '<div class="empty-state"><h3>No matching stories or repositories</h3><p>Try searching for Ethiopia, AI, TypeScript, football, or health.</p></div>' : ""}
    `;
  }

  function renderActiveView() {
    if (!state.edition) return;
    renderNavigation();

    if (state.searchQuery.trim()) {
      els.newsContainer.innerHTML = renderSearchView(state.searchQuery.trim());
    } else if (state.activeCategory === "main") {
      els.newsContainer.innerHTML = renderMainFrontPage();
    } else if (state.activeCategory === "tech") {
      els.newsContainer.innerHTML = renderTechPage();
    } else if (state.activeCategory === "github") {
      els.newsContainer.innerHTML = renderGithubTrendingPage();
    } else {
      els.newsContainer.innerHTML = renderCategoryPage(state.activeCategory);
    }

    els.loadingState.hidden = true;
    els.newsContainer.hidden = false;
  }

  function openArticleModal(article) {
    if (!article) return;
    state.activeModalArticle = article;
    const cat = article.originCategory || article.category;

    els.modalCategory.textContent = CATEGORY_LABELS[cat] || cat;
    els.modalCategory.setAttribute("data-cat", cat);
    els.modalSource.textContent = article.source;
    els.modalTitle.textContent = article.title;
    els.modalMeta.innerHTML = `
      <span>By <strong>${escapeHtml(article.author || article.source)}</strong></span>
      <span>Published ${formatRelativeTime(article.publishedAt)}</span>
      <span>${article.readMinutes || 3} min read</span>
      <span>${article.isLive ? "Live RSS Dispatch" : "Daily Editorial Desk"}</span>
    `;
    els.modalMedia.innerHTML = renderMedia(article);
    els.modalSummary.textContent = article.summary;
    els.modalBody.textContent =
      article.content && article.content !== article.summary
        ? article.content
        : `${article.summary} Follow the original publisher link below for full reporting and updates.`;

    els.modalTags.innerHTML = (article.tags || [])
      .map((tag) => `<span class="tag-pill">#${escapeHtml(tag)}</span>`)
      .join("");

    els.modalExternalWrap.innerHTML = article.url
      ? `<a class="primary-link-btn" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">Read Full Story at ${escapeHtml(article.source)} &#8599;</a>`
      : `<span class="source-pill">Curated Daily Meridian Brief — Edition ${escapeHtml(state.edition?.meta?.editionDate || "")}</span>`;

    els.modalSaveBtn.textContent = isSaved(article.id) ? "Saved ✓" : "Save";
    els.articleModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModals() {
    els.articleModal.hidden = true;
    els.savedDrawer.hidden = true;
    els.sourcesModal.hidden = true;
    document.body.style.overflow = "";
  }

  function renderSavedDrawer() {
    if (!state.savedArticles.length) {
      els.savedList.innerHTML =
        '<div class="empty-state"><p>No saved stories yet. Bookmark any article to read it later.</p></div>';
      return;
    }

    els.savedList.innerHTML = state.savedArticles
      .map((article) => {
        const cat = article.originCategory || article.category;
        return `
        <div class="saved-item">
          <div class="kicker-row">
            <span class="category-tag" data-cat="${escapeHtml(cat)}">${escapeHtml(CATEGORY_LABELS[cat] || cat)}</span>
            <button type="button" class="btn-outline" data-remove-saved="${escapeHtml(article.id)}">Remove</button>
          </div>
          <h4 data-open-saved="${escapeHtml(article.id)}">${escapeHtml(article.title)}</h4>
          <span class="source-pill">${escapeHtml(article.source)} · ${formatRelativeTime(article.publishedAt)}</span>
        </div>
      `;
      })
      .join("");
  }

  function renderSourcesModal() {
    const meta = state.edition?.meta;
    const feeds = state.edition?.feeds || [];
    if (!meta) return;

    els.sourcesBody.innerHTML = `
      <p><strong>Edition Date:</strong> ${escapeHtml(meta.editionDate)} (${escapeHtml(meta.timeZone)})</p>
      <p><strong>Last Synced:</strong> ${new Date(meta.updatedAt).toLocaleString()}</p>
      <p><strong>Next Scheduled Refresh:</strong> ${meta.nextScheduledRefreshAt ? new Date(meta.nextScheduledRefreshAt).toLocaleString() : "Every 6h & Daily Midnight Rollover"}</p>
      <p><strong>Feed Health:</strong> ${meta.stats.feedsSucceeded} / ${meta.stats.feedsAttempted} feeds active (${meta.stats.totalLiveArticles} live articles)</p>
      <table class="feed-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Source</th>
            <th>Status</th>
            <th>Items</th>
          </tr>
        </thead>
        <tbody>
          ${feeds
            .map(
              (feed) => `
            <tr>
              <td>${escapeHtml(CATEGORY_LABELS[feed.category] || feed.category)}</td>
              <td>${escapeHtml(feed.source)}</td>
              <td class="${feed.ok ? "status-ok" : "status-warn"}">${feed.ok ? "Connected" : escapeHtml(feed.error || "Fallback")}</td>
              <td>${feed.count}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  function updateHeaderMetadata() {
    const meta = state.edition?.meta;
    if (!meta) return;

    els.editionDateDisplay.textContent = formatEditionDate(
      meta.editionDate,
      meta.timeZone,
    );
    els.lastUpdatedDisplay.textContent = `· Synced ${formatRelativeTime(meta.updatedAt)}`;
    els.liveStatusText.textContent =
      meta.mode === "live-hybrid"
        ? `Live Daily Sync (${meta.stats.feedsSucceeded}/${meta.stats.feedsAttempted})`
        : "Daily Curated Edition";
    els.footerScheduleInfo.textContent = `Active edition: ${meta.editionDate} (${meta.timeZone}). Updates automatically at midnight and every 6 hours.`;
  }

  function selectCategory(catId) {
    if (!CATEGORY_LABELS[catId]) return;
    state.activeCategory = catId;
    state.searchQuery = "";
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    window.location.hash = catId;
    renderActiveView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function loadNews() {
    try {
      const response = await fetch("/api/news");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      state.edition = await response.json();
      updateHeaderMetadata();
      renderTicker();
      renderActiveView();
    } catch (err) {
      els.loadingState.hidden = true;
      els.newsContainer.hidden = false;
      els.newsContainer.innerHTML = `<div class="empty-state"><h3>Unable to load today's edition</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  async function triggerManualRefresh() {
    els.refreshBtn.classList.add("loading");
    els.refreshBtn.disabled = true;
    try {
      const res = await fetch("/api/refresh", { method: "POST" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const report = await res.json();
      await loadNews();
      showToast(
        `Daily edition synced (${report.stats.feedsSucceeded}/${report.stats.feedsAttempted} live feeds)`,
      );
    } catch (err) {
      showToast(`Sync failed: ${err.message}`);
    } finally {
      els.refreshBtn.classList.remove("loading");
      els.refreshBtn.disabled = false;
    }
  }

  function bindEvents() {
    els.footerYear.textContent = String(new Date().getFullYear());
    persistSavedArticles();

    const hashCat = window.location.hash.replace("#", "").trim();
    if (CATEGORY_LABELS[hashCat]) {
      state.activeCategory = hashCat;
    }

    els.themeToggle.addEventListener("click", toggleTheme);
    els.refreshBtn.addEventListener("click", triggerManualRefresh);
    els.brandHomeLink.addEventListener("click", (e) => {
      e.preventDefault();
      selectCategory("main");
    });

    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      els.clearSearchBtn.hidden = !state.searchQuery;
      renderActiveView();
    });

    els.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      els.searchInput.value = "";
      els.clearSearchBtn.hidden = true;
      renderActiveView();
    });

    document.addEventListener("click", (e) => {
      const saveTarget = e.target.closest("[data-save-id]");
      if (saveTarget) {
        e.stopPropagation();
        const article = findArticleById(saveTarget.dataset.saveId);
        if (article) toggleSaveArticle(article);
        return;
      }

      const catTarget = e.target.closest("[data-category]");
      if (catTarget) {
        selectCategory(catTarget.dataset.category);
        return;
      }

      const ghLangTarget = e.target.closest("[data-gh-lang]");
      if (ghLangTarget) {
        state.activeGithubLang = ghLangTarget.dataset.ghLang;
        renderActiveView();
        return;
      }

      const techPartTarget = e.target.closest("[data-tech-part]");
      if (techPartTarget) {
        state.activeTechPartition = techPartTarget.dataset.techPart;
        renderActiveView();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (e.target.id === "resetSearchViewBtn") {
        els.clearSearchBtn.click();
        return;
      }

      const articleTarget = e.target.closest("[data-article-id]");
      if (articleTarget) {
        const article = findArticleById(articleTarget.dataset.articleId);
        if (article) openArticleModal(article);
        return;
      }

      const openSavedTarget = e.target.closest("[data-open-saved]");
      if (openSavedTarget) {
        const article = state.savedArticles.find(
          (a) => a.id === openSavedTarget.dataset.openSaved,
        );
        closeModals();
        if (article) openArticleModal(article);
        return;
      }

      const removeSavedTarget = e.target.closest("[data-remove-saved]");
      if (removeSavedTarget) {
        const id = removeSavedTarget.dataset.removeSaved;
        state.savedArticles = state.savedArticles.filter((a) => a.id !== id);
        persistSavedArticles();
        renderSavedDrawer();
        renderActiveView();
      }
    });

    els.savedBtn.addEventListener("click", () => {
      renderSavedDrawer();
      els.savedDrawer.hidden = false;
      document.body.style.overflow = "hidden";
    });

    els.sourcesBtn.addEventListener("click", () => {
      renderSourcesModal();
      els.sourcesModal.hidden = false;
      document.body.style.overflow = "hidden";
    });

    els.modalSaveBtn.addEventListener("click", () => {
      if (state.activeModalArticle) toggleSaveArticle(state.activeModalArticle);
    });

    els.modalCopyBtn.addEventListener("click", async () => {
      if (!state.activeModalArticle) return;
      const targetUrl = state.activeModalArticle.url || window.location.href;
      try {
        await navigator.clipboard.writeText(targetUrl);
        showToast("Link copied to clipboard");
      } catch {
        showToast("Unable to copy link");
      }
    });

    [
      els.closeArticleModal,
      els.closeSavedDrawer,
      els.closeSourcesModal,
    ].forEach((btn) => {
      btn.addEventListener("click", closeModals);
    });

    [els.articleModal, els.savedDrawer, els.sourcesModal].forEach(
      (backdrop) => {
        backdrop.addEventListener("click", (e) => {
          if (e.target === backdrop) closeModals();
        });
      },
    );

    document.addEventListener("change", (e) => {
      if (e.target.id === "githubSortSelect") {
        state.activeGithubSort = e.target.value;
        renderActiveView();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModals();
        return;
      }
      const isInputFocused = ["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement?.tagName,
      );
      if (
        (e.key === "/" && !isInputFocused) ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")
      ) {
        e.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
      }
    });

    window.addEventListener(
      "scroll",
      () => {
        if (els.backToTopBtn) {
          els.backToTopBtn.hidden = window.scrollY < 420;
        }
      },
      { passive: true },
    );

    if (els.backToTopBtn) {
      els.backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    window.addEventListener("hashchange", () => {
      const cat = window.location.hash.replace("#", "").trim();
      if (CATEGORY_LABELS[cat] && cat !== state.activeCategory) {
        state.activeCategory = cat;
        renderActiveView();
      }
    });
  }

  initTheme();
  bindEvents();
  loadNews();
})();
