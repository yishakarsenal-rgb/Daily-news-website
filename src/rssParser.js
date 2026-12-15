const crypto = require("node:crypto");

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  mdash: "—",
  ndash: "–",
  hellip: "…",
};

function decodeEntities(text) {
  if (!text) return "";
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (full, entity) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    return NAMED_ENTITIES[entity] ?? full;
  });
}

function unwrapCdata(value) {
  if (!value) return "";
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}

function stripHtml(html) {
  if (!html) return "";
  const unwrapped = unwrapCdata(html);
  const withoutTags = unwrapped
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeEntities(withoutTags).replace(/\s+/g, " ").trim();
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const escaped = tag.replace(":", "\\:");
    const regex = new RegExp(
      `<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`,
      "i",
    );
    const match = block.match(regex);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return "";
}

function extractAtomLink(block) {
  const alternateMatch =
    block.match(
      /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i,
    ) ||
    block.match(
      /<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*\/?>/i,
    );
  if (alternateMatch) return alternateMatch[1];

  const anyHref = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (anyHref) return anyHref[1];

  return stripHtml(extractTag(block, ["link", "guid", "id"]));
}

function sanitizeHttpUrl(rawUrl) {
  if (!rawUrl) return "";
  const decoded = decodeEntities(unwrapCdata(rawUrl)).trim();
  try {
    const parsed = new URL(decoded);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

function extractImageUrl(block, rawHtmlContent) {
  const mediaMatch = block.match(
    /<media:(?:content|thumbnail)[^>]*url=["']([^"']+)["'][^>]*\/?>/i,
  );
  if (mediaMatch) {
    const url = sanitizeHttpUrl(mediaMatch[1]);
    if (url) return url;
  }

  const enclosureMatch =
    block.match(
      /<enclosure[^>]*type=["']image\/[^"']+["'][^>]*url=["']([^"']+)["'][^>]*\/?>/i,
    ) ||
    block.match(
      /<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["']image\/[^"']+["'][^>]*\/?>/i,
    );
  if (enclosureMatch) {
    const url = sanitizeHttpUrl(enclosureMatch[1]);
    if (url) return url;
  }

  const imgMatch = (rawHtmlContent || block).match(
    /<img[^>]*src=["']([^"']+)["'][^>]*>/i,
  );
  if (imgMatch) {
    const url = sanitizeHttpUrl(imgMatch[1]);
    if (url) return url;
  }

  return "";
}

function truncateText(text, maxLength = 240) {
  if (!text || text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function estimateReadMinutes(text) {
  const words = (text || "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(12, Math.ceil(words / 45)));
}

function createArticleId(category, title, link) {
  return crypto
    .createHash("sha1")
    .update(`${category}|${link || title}`)
    .digest("hex")
    .slice(0, 12);
}

/**
 * Parse RSS 2.0 or Atom XML into normalized article objects.
 */
function parseFeedXml(xmlText, { category, sourceName, keywordFilter } = {}) {
  if (!xmlText || typeof xmlText !== "string") return [];

  const rssItems = [
    ...xmlText.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi),
  ].map((m) => m[1]);
  const atomEntries =
    rssItems.length === 0
      ? [...xmlText.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(
          (m) => m[1],
        )
      : [];
  const blocks = rssItems.length > 0 ? rssItems : atomEntries;

  const articles = [];

  for (const block of blocks) {
    const title = stripHtml(extractTag(block, ["title"]));
    if (!title) continue;

    const link = sanitizeHttpUrl(extractAtomLink(block));
    const rawContent = extractTag(block, [
      "content:encoded",
      "content",
      "description",
      "summary",
    ]);
    const cleanBody = stripHtml(rawContent);
    const summary = truncateText(cleanBody || title, 230);
    const content =
      cleanBody.length > summary.length
        ? truncateText(cleanBody, 900)
        : summary;

    if (Array.isArray(keywordFilter) && keywordFilter.length > 0) {
      const haystack = `${title} ${summary}`.toLowerCase();
      const matched = keywordFilter.some((kw) =>
        haystack.includes(kw.toLowerCase()),
      );
      if (!matched) continue;
    }

    const rawDate = stripHtml(
      extractTag(block, ["pubDate", "published", "updated", "dc:date"]),
    );
    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const author =
      stripHtml(extractTag(block, ["dc:creator", "author", "name"])) ||
      sourceName ||
      "News Desk";
    const imageUrl = extractImageUrl(block, rawContent);

    const tagMatches = [
      ...block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi),
    ]
      .map((m) => stripHtml(m[1]))
      .filter((t) => t && t.length <= 28)
      .slice(0, 3);

    articles.push({
      id: createArticleId(category, title, link),
      category,
      title,
      summary,
      content,
      source: sourceName || "Wire Desk",
      author,
      url: link,
      imageUrl,
      publishedAt,
      readMinutes: estimateReadMinutes(content),
      tags: tagMatches,
      isLive: true,
    });
  }

  return articles;
}

module.exports = {
  parseFeedXml,
  stripHtml,
  decodeEntities,
  sanitizeHttpUrl,
};
