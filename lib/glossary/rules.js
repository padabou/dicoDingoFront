export function foldSortKey(value) {
  return String(value || "")
    .replace(/œ/gi, "oe")
    .replace(/Œ/g, "oe")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase("fr");
}

export function glossaryQueryKey(query) {
  return foldSortKey(String(query || "").trim());
}

export function glossaryTermMatches(term, query) {
  const needle = glossaryQueryKey(query);
  if (!needle) return false;
  return foldSortKey(term).includes(needle);
}

export function glossaryDisplayTitle(entry) {
  if (entry?.id === "galop") return "galop (allure)";
  if (entry?.id === "galop-diplome") return "Galop (diplôme)";
  return entry?.term || "";
}

export function glossaryImageSize(entry) {
  return entry?.photoFallback ? 64 : 192;
}

export function matchGlossaryEntries(entries, query) {
  const list = Array.isArray(entries) ? entries : [];
  if (!glossaryQueryKey(query)) return [];
  return list.filter((entry) => glossaryTermMatches(entry.term, query));
}

export function filterGlossaryView(entries, letters, query) {
  const list = Array.isArray(entries) ? entries : [];
  const jumpLetters = Array.isArray(letters) ? letters : [];
  const active = glossaryQueryKey(query).length > 0;
  const matched = active ? matchGlossaryEntries(list, query) : list;
  const grouped = groupGlossaryEntries(matched, jumpLetters);
  const groups = active
    ? grouped.groups.filter((group) => group.entries.length > 0)
    : grouped.groups;
  return {
    entries: matched,
    groups,
    rest: grouped.rest,
    letters: active ? groups.map((group) => group.letter) : jumpLetters,
    empty: active && matched.length === 0
  };
}

export function letterOfTerm(term) {
  const folded = foldSortKey(term).toUpperCase();
  if (!folded) return null;
  const first = folded[0];
  if (first < "A" || first > "Z") return null;
  return first;
}

export function glossaryImageAlt(entry) {
  if (entry?.photoFallback) {
    return entry.photoAlt || "Logo ÉQUIDICO";
  }
  return entry?.photoAlt || entry?.term || "";
}

export function glossaryPageModel(glossary) {
  if (!glossary || !Array.isArray(glossary.entries)) {
    return null;
  }
  const letters = Array.isArray(glossary.letters) ? glossary.letters : [];
  const grouped = groupGlossaryEntries(glossary.entries, letters);
  return {
    title: glossary.title,
    intro: glossary.intro,
    metaDescription: glossary.metaDescription,
    letters,
    entries: glossary.entries,
    groups: grouped.groups,
    rest: grouped.rest
  };
}

export function groupGlossaryEntries(entries, letters) {
  const list = Array.isArray(entries) ? entries : [];
  const jumpLetters = Array.isArray(letters) ? letters : [];
  const groups = jumpLetters.map((letter) => ({
    letter,
    entries: list.filter((entry) => letterOfTerm(entry.term) === letter)
  }));
  const placed = new Set(groups.flatMap((group) => group.entries.map((entry) => entry.id)));
  return {
    groups,
    rest: list.filter((entry) => !placed.has(entry.id))
  };
}
