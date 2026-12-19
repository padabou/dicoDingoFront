/** Cache TTLs (seconds) and tag helpers for Next.js Data Cache. */

export const REVALIDATE = {
  homepage: 900, // 15 minutes
  article: 3600, // 1 hour
  race: 21600, // 6 hours
  equipment: 21600, // 6 hours
  category: 3600, // 1 hour
  typesList: 3600, // 1 hour
  hub: 3600, // 1 hour
  glossary: 3600, // 1 hour
  search: 300 // 5 minutes — short; queries are unique
};

export const cacheTags = {
  homepage: () => ["homepage"],
  article: (slug) => [`article:${slug}`],
  race: (slug) => [`race:${slug}`],
  equipment: (slug) => [`equipment:${slug}`],
  category: (slug) => [`category:${normalizeSlug(slug)}`],
  typesList: () => ["category:list"],
  hub: (slug) => [`hub:${normalizeSlug(slug)}`],
  glossary: () => ["glossary"]
};

export function normalizeSlug(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/_/g, "-")
    .trim();
}

/**
 * Resolve fetch cache policy for a content detail by API type.
 * RACE → 6h / race:slug ; MATERIEL_* → 6h / equipment:slug ; else article 1h.
 */
export function contentCache(type, slug) {
  const t = String(type || "")
    .toUpperCase()
    .replace(/-/g, "_");
  const safeSlug = normalizeSlug(slug);

  if (t === "RACE") {
    return {
      revalidate: REVALIDATE.race,
      tags: cacheTags.race(safeSlug)
    };
  }

  if (t.startsWith("MATERIEL")) {
    return {
      revalidate: REVALIDATE.equipment,
      tags: cacheTags.equipment(safeSlug)
    };
  }

  return {
    revalidate: REVALIDATE.article,
    tags: cacheTags.article(safeSlug)
  };
}

export function homepageCache() {
  return {
    revalidate: REVALIDATE.homepage,
    tags: cacheTags.homepage()
  };
}

export function categoryCache(typeSlug) {
  return {
    revalidate: REVALIDATE.category,
    tags: cacheTags.category(typeSlug)
  };
}

export function typesListCache() {
  return {
    revalidate: REVALIDATE.typesList,
    tags: cacheTags.typesList()
  };
}

export function searchCache() {
  return {
    revalidate: REVALIDATE.search
  };
}

export function hubCache(slug) {
  return {
    revalidate: REVALIDATE.hub,
    tags: cacheTags.hub(slug)
  };
}

export function glossaryCache() {
  return {
    revalidate: REVALIDATE.glossary,
    tags: cacheTags.glossary()
  };
}
