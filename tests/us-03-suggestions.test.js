import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { foldSortKey } from "../lib/glossary/rules.js";
import { contrastRatio, THEME_COLORS } from "../lib/contrast.js";
import {
  SUGGESTION_DEBOUNCE_MS,
  SUGGESTION_EMPTY_LABEL,
  SUGGESTION_MORE_LABEL,
  fullSearchHref,
  isLatestSuggestionResponse,
  nextSuggestionIndex,
  readSuggestionsPayload,
  safeArticleHref,
  shouldRequestSuggestions,
  suggestionEnterHref,
  suggestionOptionCount,
  suggestionsRequestUrl
} from "../lib/search/suggestions.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("US-03 search suggestions", () => {
  it("AC-1 FR-1: under 3 characters after trim, no suggestions request", () => {
    assert.equal(shouldRequestSuggestions(""), false);
    assert.equal(shouldRequestSuggestions("  "), false);
    assert.equal(shouldRequestSuggestions("ét"), false);
    assert.equal(shouldRequestSuggestions("  ab "), false);
    assert.equal(suggestionsRequestUrl("ab"), "");
    assert.equal(SUGGESTION_DEBOUNCE_MS, 200);
  });

  it("AC-2 AC-24: from 3 characters the browser path encodes the trimmed query", () => {
    assert.equal(shouldRequestSuggestions("etr"), true);
    assert.equal(shouldRequestSuggestions("  etr  "), true);
    assert.equal(suggestionsRequestUrl("  etrier  "), "/api/search/suggestions?q=etrier");
    assert.equal(suggestionsRequestUrl("pur sang"), "/api/search/suggestions?q=pur%20sang");
  });

  it("AC-3 FR-6: fold keeps accented titles matchable as etrier", () => {
    assert.equal(foldSortKey("étrier"), "etrier");
    assert.equal(foldSortKey("Étrier").includes(foldSortKey("etrier")), true);
  });

  it("AC-6 AC-7: empty and more labels stay the agreed copy", () => {
    assert.equal(SUGGESTION_EMPTY_LABEL, "Aucune fiche trouvée");
    assert.equal(SUGGESTION_MORE_LABEL, "Voir tous les résultats");
  });

  it("AC-2 FR-4: payload keeps at most 5 fiches ordered by folded title", () => {
    const payload = readSuggestionsPayload({
      more: true,
      suggestions: [
        { title: "Zèbre", typeLabel: "Race", href: "/article/race/zebre" },
        { title: "Étrier", typeLabel: "Matériel", href: "/article/materiel-cavalier/etrier" },
        { title: "selle", typeLabel: "Matériel", href: "/article/materiel-cheval/selle" },
        { title: "Alezan", typeLabel: "Robe", href: "/article/robe/alezan" },
        { title: "Bride", typeLabel: "Matériel", href: "/article/materiel-cheval/bride" },
        { title: "Pur-sang", typeLabel: "Race", href: "/article/race/pur-sang" },
        { title: "Glossaire", typeLabel: "Glossaire", href: "/glossaire#hongre" }
      ]
    });

    assert.equal(payload.suggestions.length, 5);
    assert.deepEqual(
      payload.suggestions.map((item) => item.title),
      ["Alezan", "Bride", "Étrier", "Pur-sang", "selle"]
    );
    assert.equal(payload.more, true);
    assert.equal(
      payload.suggestions.every((item) => item.href.startsWith("/article/")),
      true
    );
  });

  it("AC-8 EC-8: unsafe hrefs are dropped and article paths stay", () => {
    assert.equal(safeArticleHref("/article/race/adaev"), "/article/race/adaev");
    assert.equal(safeArticleHref("/article/materiel-cheval/selle"), "/article/materiel-cheval/selle");
    assert.equal(safeArticleHref("/glossaire#hongre"), "");
    assert.equal(safeArticleHref("https://equidico.fr/article/race/adaev"), "");
    assert.equal(safeArticleHref(""), "");
    const payload = readSuggestionsPayload({
      suggestions: [
        { title: "Adaev", typeLabel: "Race", href: "/article/race/adaev" },
        { title: "Hongre", typeLabel: "Glossaire", href: "/glossaire#hongre" },
        { title: "Sans type", typeLabel: "", href: "/article/race/x" }
      ]
    });
    assert.deepEqual(payload.suggestions, [{ title: "Adaev", typeLabel: "Race", href: "/article/race/adaev" }]);
  });

  it("AC-9 AC-11: Enter opens full search unless a suggestion is active", () => {
    const suggestions = [{ title: "Étrier", typeLabel: "Matériel", href: "/article/materiel-cavalier/etrier" }];
    assert.equal(fullSearchHref("etrier"), "/recherche?search=etrier");
    assert.equal(suggestionEnterHref(-1, suggestions, false, "etrier"), "/recherche?search=etrier");
    assert.equal(suggestionEnterHref(0, suggestions, false, "etrier"), "/article/materiel-cavalier/etrier");
    assert.equal(suggestionEnterHref(1, suggestions, true, "etrier"), "/recherche?search=etrier");
    assert.equal(suggestionOptionCount(suggestions, true), 2);
    assert.equal(nextSuggestionIndex(-1, "down", 2), 0);
    assert.equal(nextSuggestionIndex(0, "down", 2), 1);
    assert.equal(nextSuggestionIndex(1, "up", 2), 0);
    assert.equal(nextSuggestionIndex(0, "up", 2), -1);
  });

  it("AC-19: a stale suggestions response cannot replace a newer query", () => {
    assert.equal(isLatestSuggestionResponse(1, 2, false), false);
    assert.equal(isLatestSuggestionResponse(2, 2, true), false);
    assert.equal(isLatestSuggestionResponse(2, 2, false), true);
  });

  it("AC-20: a failed payload does not invent fiches", () => {
    assert.deepEqual(readSuggestionsPayload(null), { suggestions: [], more: false });
    assert.deepEqual(readSuggestionsPayload({ suggestions: "nope" }), { suggestions: [], more: false });
  });

  it("AC-21: suggestion text contrast stays at least 4.5:1", () => {
    assert.equal(contrastRatio(THEME_COLORS.customGrey, THEME_COLORS.white) >= 4.5, true);
    assert.equal(contrastRatio(THEME_COLORS.white, THEME_COLORS.black) >= 4.5, true);
    assert.equal(contrastRatio(THEME_COLORS.white, THEME_COLORS.gray800) >= 4.5, true);
  });

  it("AC-18 AC-25: searchbar fetches only after typing and the package adds no dependency", async () => {
    const source = await readFile(path.join(root, "components/searchbar.js"), "utf8");
    const manifest = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    assert.match(source, /suggestionsRequestUrl/);
    assert.match(source, /SUGGESTION_DEBOUNCE_MS/);
    assert.match(source, /role="combobox"/);
    assert.match(source, /role="listbox"/);
    assert.match(source, /aria-activedescendant/);
    assert.match(source, /cache: "no-store"/);
    assert.equal(source.includes("useEffect"), true);
    assert.deepEqual(Object.keys(manifest.dependencies).sort(), [
      "@headlessui/react",
      "@heroicons/react",
      "@next/third-parties",
      "@sentry/nextjs",
      "@tailwindcss/postcss",
      "@tailwindcss/typography",
      "autoprefixer",
      "axios",
      "clsx",
      "date-fns",
      "eslint",
      "eslint-config-next",
      "html-react-parser",
      "next",
      "postcss",
      "postcss-cli",
      "prettier",
      "prettier-plugin-tailwindcss",
      "react",
      "react-dom",
      "react-hook-form",
      "server-only-context",
      "sharp",
      "swr",
      "tailwindcss",
      "typescript"
    ]);
  });

  it("AC-24: local rewrite sends /api to NEXT_API_URL", async () => {
    const config = await readFile(path.join(root, "next.config.js"), "utf8");
    assert.match(config, /source: "\/api\/:path\*"/);
    assert.match(config, /process\.env\.NEXT_API_URL/);
  });
});
