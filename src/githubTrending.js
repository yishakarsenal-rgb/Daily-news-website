const { FETCH_TIMEOUT_MS, GITHUB_TRENDING_LIMIT } = require("./config");
const { decodeEntities, stripHtml } = require("./rssParser");

function parseCompactNumber(raw) {
  if (!raw) return 0;
  const cleaned = raw.replace(/,/g, "").trim().toLowerCase();
  const match = cleaned.match(/([\d.]+)\s*([km])?/);
  if (!match) return 0;
  const num = Number.parseFloat(match[1]);
  if (!Number.isFinite(num)) return 0;
  if (match[2] === "k") return Math.round(num * 1000);
  if (match[2] === "m") return Math.round(num * 1000000);
  return Math.round(num);
}

function parseGithubTrendingHtml(html) {
  if (!html || typeof html !== "string") return [];

  const rows = [
    ...html.matchAll(
      /<article\b[^>]*class="[^"]*Box-row[^"]*"[^>]*>([\s\S]*?)<\/article>/gi,
    ),
  ];
  const repos = [];

  for (const rowMatch of rows) {
    const block = rowMatch[1];
    const repoLinkMatch = block.match(
      /<h2[^>]*>[\s\S]*?<a[^>]*href="\/([^"/?#]+\/[^"/?#]+)"[^>]*>/i,
    );
    if (!repoLinkMatch) continue;

    const fullName = repoLinkMatch[1].trim();
    const [owner, name] = fullName.split("/");
    if (!owner || !name) continue;

    const descMatch = block.match(
      /<p[^>]*class="[^"]*col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/i,
    );
    const description = descMatch
      ? stripHtml(descMatch[1])
      : "No description provided.";

    const langMatch = block.match(
      /<span[^>]*itemprop="programmingLanguage"[^>]*>([\s\S]*?)<\/span>/i,
    );
    const language = langMatch ? stripHtml(langMatch[1]) : "Other";

    const starsMatch = block.match(
      /href="\/[^"]+\/stargazers"[^>]*>([\s\S]*?)<\/a>/i,
    );
    const forksMatch = block.match(
      /href="\/[^"]+\/forks"[^>]*>([\s\S]*?)<\/a>/i,
    );
    const todayMatch = block.match(/([\d,]+)\s+stars\s+today/i);

    repos.push({
      rank: repos.length + 1,
      fullName,
      owner,
      name,
      url: `https://github.com/${fullName}`,
      description: decodeEntities(description),
      language,
      stars: parseCompactNumber(starsMatch ? stripHtml(starsMatch[1]) : "0"),
      forks: parseCompactNumber(forksMatch ? stripHtml(forksMatch[1]) : "0"),
      starsToday: todayMatch ? parseCompactNumber(todayMatch[1]) : 0,
      isLive: true,
    });

    if (repos.length >= GITHUB_TRENDING_LIMIT) break;
  }

  return repos;
}

function buildFallbackGithubTrending() {
  const curated = [
    [
      "deepseek-ai/DeepSeek-R1",
      "Open-weight reasoning models and reinforcement-learning training recipes.",
      "Python",
      88400,
      16200,
      940,
    ],
    [
      "vercel/next.js",
      "The React Framework for the Web with App Router and server actions.",
      "JavaScript",
      131000,
      28100,
      410,
    ],
    [
      "microsoft/vscode",
      "Visual Studio Code — open-source code editor.",
      "TypeScript",
      169000,
      31200,
      380,
    ],
    [
      "ollama/ollama",
      "Get up and running with Llama, DeepSeek, Gemma, and local LLMs.",
      "Go",
      124000,
      9900,
      620,
    ],
    [
      "shadcn-ui/ui",
      "Beautifully designed, accessible React components built with Tailwind CSS.",
      "TypeScript",
      84200,
      5600,
      355,
    ],
    [
      "astral-sh/uv",
      "An extremely fast Python package and project manager, written in Rust.",
      "Rust",
      46500,
      1350,
      490,
    ],
    [
      "n8n-io/n8n",
      "Fair-code workflow automation platform with native AI capabilities.",
      "TypeScript",
      67800,
      17400,
      430,
    ],
    [
      "langchain-ai/langgraph",
      "Build resilient language agents as stateful graphs.",
      "Python",
      11200,
      1750,
      265,
    ],
    [
      "tailwindlabs/tailwindcss",
      "A utility-first CSS framework for rapid UI development.",
      "TypeScript",
      86400,
      4400,
      220,
    ],
    [
      "denoland/deno",
      "A modern, secure runtime for JavaScript and TypeScript.",
      "Rust",
      102000,
      5600,
      195,
    ],
    [
      "sveltejs/svelte",
      "Web development for the rest of us — cybernetically enhanced web apps.",
      "JavaScript",
      81900,
      4400,
      180,
    ],
    [
      "zed-industries/zed",
      "High-performance, multiplayer code editor written in Rust.",
      "Rust",
      56200,
      3700,
      290,
    ],
    [
      "supabase/supabase",
      "The open-source Firebase alternative built on PostgreSQL.",
      "TypeScript",
      79800,
      8100,
      240,
    ],
    [
      "open-webui/open-webui",
      "User-friendly self-hosted AI interface for Ollama and OpenAI-compatible APIs.",
      "Python",
      68400,
      8200,
      510,
    ],
    [
      "pocketbase/pocketbase",
      "Open-source Go backend in 1 file with embedded SQLite and realtime subscriptions.",
      "Go",
      44900,
      2200,
      210,
    ],
    [
      "biomejs/biome",
      "One toolchain for your web project — fast formatter and linter in Rust.",
      "Rust",
      18400,
      620,
      175,
    ],
    [
      "fastapi/fastapi",
      "FastAPI framework, high performance, easy to learn, fast to code.",
      "Python",
      82300,
      7100,
      190,
    ],
    [
      "vitejs/vite",
      "Next generation frontend tooling with instant HMR.",
      "TypeScript",
      71600,
      6500,
      165,
    ],
    [
      "apache/superset",
      "Data visualization and data exploration platform.",
      "Python",
      65100,
      14800,
      130,
    ],
    [
      "tldraw/tldraw",
      "Infinite canvas SDK and collaborative whiteboard for React.",
      "TypeScript",
      38700,
      2400,
      155,
    ],
    [
      "excalidraw/excalidraw",
      "Virtual whiteboard for sketching hand-drawn like diagrams.",
      "TypeScript",
      95400,
      9400,
      205,
    ],
    [
      "duckdb/duckdb",
      "An in-process SQL OLAP database management system.",
      "C++",
      27800,
      2200,
      185,
    ],
    [
      "caddyserver/caddy",
      "Fast and extensible multi-platform HTTP/1-2-3 web server with automatic HTTPS.",
      "Go",
      62400,
      4200,
      140,
    ],
    [
      "traefik/traefik",
      "The Cloud Native Application Proxy.",
      "Go",
      53600,
      5200,
      125,
    ],
    [
      "ruffle-rs/ruffle",
      "A Flash Player emulator written in Rust.",
      "Rust",
      16200,
      840,
      110,
    ],
    [
      "oven-sh/bun",
      "Incredibly fast JavaScript runtime, bundler, test runner, and package manager.",
      "TypeScript",
      77100,
      3000,
      310,
    ],
    [
      "honojs/hono",
      "Fast, lightweight Web Standards framework for Cloudflare Workers, Bun, Deno, and Node.js.",
      "TypeScript",
      23400,
      720,
      195,
    ],
    [
      "huggingface/transformers",
      "State-of-the-art Machine Learning for PyTorch, TensorFlow, and JAX.",
      "Python",
      142000,
      28500,
      340,
    ],
    [
      "vllm-project/vllm",
      "A high-throughput and memory-efficient inference and serving engine for LLMs.",
      "Python",
      42800,
      6400,
      390,
    ],
    [
      "ggml-org/llama.cpp",
      "LLM inference in C/C++ with minimal setup and wide hardware support.",
      "C++",
      76500,
      11100,
      325,
    ],
    [
      "browser-use/browser-use",
      "Make websites accessible for AI agents.",
      "Python",
      41200,
      4300,
      540,
    ],
    [
      "firecrawl/firecrawl",
      "Turn entire websites into LLM-ready markdown or structured data.",
      "TypeScript",
      31800,
      2700,
      285,
    ],
    [
      "slidevjs/slidev",
      "Presentation slides for developers using Markdown.",
      "TypeScript",
      35900,
      1500,
      120,
    ],
    [
      "tauri-apps/tauri",
      "Build smaller, faster, and more secure desktop and mobile applications with web frontends.",
      "Rust",
      90800,
      2800,
      230,
    ],
    [
      "neovim/neovim",
      "Vim-fork focused on extensibility and usability.",
      "C",
      87400,
      5900,
      170,
    ],
    [
      "astral-sh/ruff",
      "An extremely fast Python linter and code formatter, written in Rust.",
      "Rust",
      37200,
      1280,
      215,
    ],
    [
      "pydantic/pydantic",
      "Data validation using Python type hints.",
      "Python",
      22900,
      2000,
      145,
    ],
    [
      "prisma/prisma",
      "Next-generation ORM for Node.js & TypeScript.",
      "TypeScript",
      41600,
      1700,
      130,
    ],
    [
      "drizzle-team/drizzle-orm",
      "Headless TypeScript ORM with zero dependencies.",
      "TypeScript",
      27100,
      820,
      185,
    ],
    [
      "coollabsio/coolify",
      "An open-source & self-hostable Heroku / Netlify / Vercel alternative.",
      "TypeScript",
      39400,
      2300,
      275,
    ],
    [
      "immich-app/immich",
      "High performance self-hosted photo and video management solution.",
      "TypeScript",
      62800,
      3300,
      315,
    ],
    [
      "ghostfolio/ghostfolio",
      "Open source wealth management software built with web technologies.",
      "TypeScript",
      5900,
      610,
      95,
    ],
    [
      "gitleaks/gitleaks",
      "Find secrets with Gitleaks — fast SAST secret scanning.",
      "Go",
      19300,
      1550,
      120,
    ],
    [
      "projectdiscovery/nuclei",
      "Fast and customizable vulnerability scanner based on simple YAML DSL.",
      "Go",
      22600,
      2750,
      160,
    ],
    [
      "aquasecurity/trivy",
      "Find vulnerabilities, misconfigurations, secrets, SBOM in containers and code.",
      "Go",
      25800,
      2450,
      145,
    ],
    [
      "prometheus/prometheus",
      "The Prometheus monitoring system and time series database.",
      "Go",
      57500,
      9400,
      115,
    ],
    [
      "grafana/grafana",
      "The open and composable observability and data visualization platform.",
      "TypeScript",
      67200,
      12500,
      150,
    ],
    [
      "ClickHouse/ClickHouse",
      "Real-time analytics DBMS for high-throughput SQL queries.",
      "C++",
      39800,
      7100,
      165,
    ],
    [
      "qdrant/qdrant",
      "High-performance, massive-scale Vector Database and Vector Search Engine.",
      "Rust",
      22900,
      1550,
      175,
    ],
    [
      "modelcontextprotocol/servers",
      "Official reference implementations for Model Context Protocol (MCP) servers.",
      "TypeScript",
      34500,
      3900,
      480,
    ],
  ];

  return curated
    .slice(0, GITHUB_TRENDING_LIMIT)
    .map(([fullName, description, language, stars, forks, starsToday], idx) => {
      const [owner, name] = fullName.split("/");
      return {
        rank: idx + 1,
        fullName,
        owner,
        name,
        url: `https://github.com/${fullName}`,
        description,
        language,
        stars,
        forks,
        starsToday,
        isLive: false,
      };
    });
}

function mergeUniqueRepos(
  primaryRepos,
  secondaryRepos,
  limit = GITHUB_TRENDING_LIMIT,
) {
  const seen = new Set();
  const merged = [];

  for (const repo of [...primaryRepos, ...secondaryRepos]) {
    const key = (repo.fullName || "").toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push({ ...repo, rank: merged.length + 1 });
    if (merged.length >= limit) break;
  }

  return merged;
}

async function fetchGithubTrending({
  fetchImpl = globalThis.fetch,
  timeoutMs = FETCH_TIMEOUT_MS,
} = {}) {
  const fallback = buildFallbackGithubTrending();
  if (typeof fetchImpl !== "function") {
    return { mode: "curated-fallback", repos: fallback };
  }

  let liveTrending = [];
  let liveSearch = [];

  // 1. Primary: GitHub Daily Trending HTML (25 repos)
  try {
    const res = await fetchImpl("https://github.com/trending?since=daily", {
      headers: {
        "User-Agent": "MeridianDailyNewsBot/1.0",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.ok) {
      const html = await res.text();
      liveTrending = parseGithubTrendingHtml(html);
    }
  } catch {
    // Continue to Search API
  }

  // 2. Secondary: GitHub REST Search API (up to 50 recently pushed top-starred repos)
  if (liveTrending.length < GITHUB_TRENDING_LIMIT) {
    try {
      const weekAgo = new Date(Date.now() - 7 * 86400 * 1000)
        .toISOString()
        .slice(0, 10);
      const apiUrl = `https://api.github.com/search/repositories?q=stars:>500+pushed:>=${weekAgo}&sort=stars&order=desc&per_page=${GITHUB_TRENDING_LIMIT}`;
      const res = await fetchImpl(apiUrl, {
        headers: {
          "User-Agent": "MeridianDailyNewsBot/1.0",
          Accept: "application/vnd.github+json",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.ok) {
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        liveSearch = items.slice(0, GITHUB_TRENDING_LIMIT).map((repo, idx) => ({
          rank: idx + 1,
          fullName: repo.full_name,
          owner: repo.owner?.login || repo.full_name.split("/")[0],
          name: repo.name,
          url: repo.html_url,
          description: repo.description || "No description provided.",
          language: repo.language || "Other",
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          starsToday: 0,
          isLive: true,
        }));
      }
    } catch {
      // Fall through to merge with curated fallback
    }
  }

  if (liveTrending.length > 0) {
    const combined = mergeUniqueRepos(
      liveTrending,
      [...liveSearch, ...fallback],
      GITHUB_TRENDING_LIMIT,
    );
    return { mode: "live-trending", repos: combined };
  }

  if (liveSearch.length > 0) {
    const combined = mergeUniqueRepos(
      liveSearch,
      fallback,
      GITHUB_TRENDING_LIMIT,
    );
    return { mode: "live-search", repos: combined };
  }

  return { mode: "curated-fallback", repos: fallback };
}

module.exports = {
  fetchGithubTrending,
  parseGithubTrendingHtml,
  buildFallbackGithubTrending,
};
