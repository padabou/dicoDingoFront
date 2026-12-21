import { foldSortKey } from "@/lib/glossary/rules";

export const SUGGESTION_MIN_CHARS = 3;
export const SUGGESTION_LIMIT = 5;
export const SUGGESTION_DEBOUNCE_MS = 200;
export const SUGGESTION_EMPTY_LABEL = "Aucune fiche trouvée";
export const SUGGESTION_MORE_LABEL = "Voir tous les résultats";

export function suggestionQuery(value) {
  return String(value || "").trim();
}

export function shouldRequestSuggestions(value) {
  return suggestionQuery(value).length >= SUGGESTION_MIN_CHARS;
}

export function suggestionsRequestUrl(value) {
  if (!shouldRequestSuggestions(value)) return "";
  return `/api/search/suggestions?q=${encodeURIComponent(suggestionQuery(value))}`;
}

export function fullSearchHref(value) {
  const query = String(value || "");
  if (!query.trim()) return "";
  return `/recherche?search=${query}`;
}

export function safeArticleHref(href) {
  if (typeof href !== "string") return "";
  const value = href.trim();
  if (!value.startsWith("/article/")) return "";
  if (value.includes("://") || value.includes("//") || value.includes("..") || value.includes("\\") || value.includes("?")) {
    return "";
  }
  return value;
}

export function readSuggestionsPayload(payload) {
  const source = payload && Array.isArray(payload.suggestions) ? payload.suggestions : [];
  const suggestions = [];

  for (const item of source) {
    const title = typeof item?.title === "string" ? item.title.trim() : "";
    const typeLabel = typeof item?.typeLabel === "string" ? item.typeLabel.trim() : "";
    const href = safeArticleHref(item?.href);
    if (!title || !typeLabel || !href) continue;
    suggestions.push({ title, typeLabel, href });
  }

  suggestions.sort((left, right) => {
    const folded = foldSortKey(left.title).localeCompare(foldSortKey(right.title), "fr");
    if (folded !== 0) return folded;
    return left.title.localeCompare(right.title, "fr");
  });

  return {
    suggestions: suggestions.slice(0, SUGGESTION_LIMIT),
    more: payload?.more === true
  };
}

export function suggestionOptionCount(suggestions, more) {
  const count = Array.isArray(suggestions) ? suggestions.length : 0;
  return more ? count + 1 : count;
}

export function nextSuggestionIndex(current, direction, count) {
  if (!count) return -1;
  if (direction === "down") {
    if (current < 0) return 0;
    return Math.min(current + 1, count - 1);
  }
  if (direction === "up") {
    if (current <= 0) return -1;
    return current - 1;
  }
  return current;
}

export function suggestionEnterHref(activeIndex, suggestions, more, query) {
  const list = Array.isArray(suggestions) ? suggestions : [];
  if (activeIndex >= 0 && activeIndex < list.length) {
    return safeArticleHref(list[activeIndex]?.href);
  }
  if (more && activeIndex === list.length) {
    return fullSearchHref(query);
  }
  return fullSearchHref(query);
}

export function isLatestSuggestionResponse(requestId, latestId, aborted) {
  return aborted !== true && requestId === latestId;
}
