export const CATEGORY_PAGE_SIZE = 50;

export function foldLetter(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toUpperCase();
}

export function normalizeLetter(raw) {
  if (raw == null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed || trimmed.toLowerCase() === "toutes") return null;
  const folded = foldLetter(trimmed);
  if (folded.length !== 1 || folded < "A" || folded > "Z") return null;
  return folded;
}

export function normalizePage(raw, totalPages) {
  const parsed = Number.parseInt(String(raw ?? ""), 10);
  const page = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  if (totalPages == null || totalPages === "") return page;
  const total = Number(totalPages);
  if (!Number.isFinite(total) || total < 1) return 1;
  return Math.min(page, total);
}

export function categoryHref(category, { letter, page } = {}) {
  const params = new URLSearchParams();
  const normalizedLetter = normalizeLetter(letter);
  const normalizedPage = Number.parseInt(String(page ?? ""), 10);
  if (normalizedLetter) params.set("lettre", normalizedLetter);
  if (Number.isFinite(normalizedPage) && normalizedPage > 1) {
    params.set("page", String(normalizedPage));
  }
  const query = params.toString();
  return query ? `/article/${category}?${query}` : `/article/${category}`;
}

export function isLongCategory(totalElements) {
  return Number(totalElements) > CATEGORY_PAGE_SIZE;
}

export function shouldShowLetterIndex(articles) {
  const categoryTotal = articles?.categoryTotalElements;
  if (categoryTotal != null && categoryTotal !== "") {
    return isLongCategory(categoryTotal);
  }
  if (articles?.letterIndex === true || articles?.letterIndex === false) {
    return articles.letterIndex;
  }
  return isLongCategory(articles?.totalElements);
}

export function categoryView(articlesPayload, letter) {
  const showLetterIndex = shouldShowLetterIndex(articlesPayload);
  const activeLetter = showLetterIndex ? normalizeLetter(letter) : null;
  const articles = Array.isArray(articlesPayload?.articles) ? articlesPayload.articles : [];
  return {
    showLetterIndex,
    activeLetter,
    letters: showLetterIndex && Array.isArray(articlesPayload?.letters) ? articlesPayload.letters : [],
    articles,
    emptyMessage: articles.length === 0 ? emptyCategoryMessage(activeLetter) : null
  };
}

export function categoryPageMetadata(category, type) {
  return {
    title: type?.metaTitle,
    description: type?.metaDescription,
    alternates: {
      canonical: categoryCanonical(category)
    }
  };
}

export function paginationControlKind(active) {
  return active ? "link" : "disabled";
}

export function categoryPaginationFromApi(articles) {
  return paginationState({
    currentPage: articles?.currentPage,
    totalPages: articles?.totalPages
  });
}

export function emptyCategoryMessage(letter) {
  return letter ? "Aucune fiche pour cette lettre." : "Aucune fiche publiée.";
}

export function categoryCanonical(category) {
  return `/article/${category}`;
}

export function resolveCategoryQuery({ lettre, page } = {}) {
  const raw = lettre == null ? "" : String(lettre).trim();
  const letter = normalizeLetter(lettre);
  const invalid = raw !== "" && raw.toLowerCase() !== "toutes" && letter == null;
  if (invalid) {
    return { letter: null, page: 1 };
  }
  return {
    letter,
    page: normalizePage(page, null)
  };
}

export function paginationState({ currentPage, totalPages }) {
  const total = Number(totalPages) || 0;
  const current = normalizePage(currentPage, total || 1);
  const show = total > 1;
  return {
    show,
    currentPage: current,
    totalPages: total,
    start: { page: 1, active: show && current > 1 },
    previous: { page: current > 1 ? current - 1 : null, active: show && current > 1 },
    next: { page: current < total ? current + 1 : null, active: show && current < total },
    last: { page: total, active: show && current < total }
  };
}
