export function foldSortKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLocaleLowerCase("fr");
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
