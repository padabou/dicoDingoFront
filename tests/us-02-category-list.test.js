import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CATEGORY_PAGE_SIZE,
  categoryHref,
  categoryPageMetadata,
  categoryPaginationFromApi,
  categoryView,
  emptyCategoryMessage,
  isLongCategory,
  normalizeLetter,
  normalizePage,
  paginationControlKind,
  paginationState,
  resolveCategoryQuery,
  shouldShowLetterIndex
} from "../lib/categoryList.js";
import {
  categoryCurrentPageClass,
  categoryLetterClass,
  categoryPaginationClass
} from "../lib/categoryUi.js";
import { contrastRatio, THEME_COLORS } from "../lib/contrast.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const originalFetch = globalThis.fetch;

beforeEach(() => {
  process.env.NEXT_API_URL = "http://category.test";
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("US-02 category letter index and pagination", () => {
  it("AC-1 FR-1 FR-15: a category with at most 50 published fiches hides the letter index", () => {
    assert.equal(CATEGORY_PAGE_SIZE, 50);
    assert.equal(isLongCategory(50), false);
    assert.equal(isLongCategory(12), false);
    assert.equal(shouldShowLetterIndex({ letterIndex: true, categoryTotalElements: 50 }), false);
    const view = categoryView(
      { categoryTotalElements: 50, letterIndex: false, letters: ["A"], articles: [{ slug: "adaev", title: "Adaev" }] },
      "A"
    );
    assert.equal(view.showLetterIndex, false);
    assert.equal(view.activeLetter, null);
    assert.deepEqual(view.letters, []);
  });

  it("AC-2 FR-2 FR-16: a category with more than 50 published fiches shows the letter index", () => {
    assert.equal(isLongCategory(51), true);
    assert.equal(isLongCategory(793), true);
    assert.equal(shouldShowLetterIndex({ letterIndex: false, categoryTotalElements: 793 }), true);
    const view = categoryView(
      { categoryTotalElements: 793, letters: ["A", "Z"], articles: [{ slug: "adaev", title: "Adaev" }] },
      null
    );
    assert.equal(view.showLetterIndex, true);
    assert.deepEqual(view.letters, ["A", "Z"]);
  });

  it("AC-3 FR-9 FR-17: the category request sends the chosen letter and renders the API list", async () => {
    const { getTypeWithArticle } = await import("../lib/type/client.js");
    let requested;
    globalThis.fetch = async (url) => {
      requested = String(url);
      return {
        ok: true,
        json: async () => ({
          slug: "race",
          articles: {
            categoryTotalElements: 793,
            letters: ["A"],
            currentPage: 1,
            totalPages: 1,
            articles: [{ slug: "adaev", title: "Adaev" }]
          }
        })
      };
    };
    const type = await getTypeWithArticle("RACE", 1, "A");
    assert.equal(requested.includes("lettre=A"), true);
    assert.equal(requested.includes("page=1"), true);
    const view = categoryView(type.articles, "A");
    assert.deepEqual(view.articles.map((article) => article.title), ["Adaev"]);
    assert.equal(view.activeLetter, "A");
  });

  it("AC-5 FR-6 FR-7: Toutes clears the letter and returns page 1", () => {
    assert.equal(normalizeLetter("Toutes"), null);
    assert.equal(categoryHref("race", { letter: "Toutes", page: 1 }), "/article/race");
    assert.deepEqual(resolveCategoryQuery({ lettre: "Toutes" }), {
      letter: null,
      page: 1
    });
  });

  it("AC-6 FR-10 FR-11 FR-12: first page keeps start and previous visible and inactive", () => {
    const state = paginationState({ currentPage: 1, totalPages: 4 });
    assert.equal(state.show, true);
    assert.deepEqual(state.start, { page: 1, active: false });
    assert.deepEqual(state.previous, { page: null, active: false });
    assert.equal(state.next.active, true);
    assert.equal(state.last.active, true);
    assert.equal(paginationControlKind(state.start.active), "disabled");
    assert.equal(paginationControlKind(state.next.active), "link");
    assert.equal(state.currentPage, 1);
    assert.equal(state.totalPages, 4);
  });

  it("AC-7 FR-10 FR-11 FR-12: last page keeps next and last visible and inactive", () => {
    const state = paginationState({ currentPage: 4, totalPages: 4 });
    assert.equal(state.next.active, false);
    assert.equal(state.last.active, false);
    assert.equal(paginationControlKind(state.next.active), "disabled");
    assert.equal(state.start.active, true);
    assert.equal(state.previous.active, true);
    assert.equal(state.currentPage, 4);
    assert.equal(state.totalPages, 4);
  });

  it("AC-8 FR-14: a shared URL keeps lettre and page", () => {
    assert.equal(
      categoryHref("race", { letter: "A", page: 2 }),
      "/article/race?lettre=A&page=2"
    );
    assert.deepEqual(resolveCategoryQuery({ lettre: "A", page: "2" }), {
      letter: "A",
      page: 2
    });
  });

  it("AC-9 FR-8: accented letter queries fold to E", () => {
    assert.equal(normalizeLetter("é"), "E");
    assert.equal(normalizeLetter("È"), "E");
    assert.notEqual(normalizeLetter("é"), "É");
    assert.equal(categoryHref("race", { letter: "é" }), "/article/race?lettre=E");
  });

  it("AC-11 FR-13: pagination is hidden when the current view fits on one page", () => {
    assert.equal(paginationState({ currentPage: 1, totalPages: 1 }).show, false);
    assert.equal(paginationState({ currentPage: 1, totalPages: 0 }).show, false);
  });

  it("AC-12 FR-19: canonical stays the category path", async () => {
    const metadata = categoryPageMetadata("race", { metaTitle: "Races", metaDescription: "Liste" });
    assert.equal(metadata.alternates.canonical, "/article/race");
    assert.equal(metadata.title, "Races");
    const page = await readFile(path.join(root, "app/(website)/article/[category]/page.js"), "utf8");
    const category = await readFile(path.join(root, "app/(website)/article/[category]/category.js"), "utf8");
    assert.equal(page.includes("categoryPageMetadata(category, type)"), true);
    assert.equal(page.includes("view.letter"), true);
    assert.equal(category.includes("categoryView(type?.articles, letter)"), true);
  });

  it("EC-1: missing page is page 1", () => {
    assert.equal(normalizePage(undefined, 4), 1);
    assert.equal(resolveCategoryQuery({}).page, 1);
  });

  it("EC-2: invalid page does not throw; pagination follows the API page clamped to the last page", () => {
    assert.equal(normalizePage("0", 4), 1);
    assert.equal(normalizePage("-2", 4), 1);
    assert.equal(normalizePage("nope", 4), 1);
    assert.equal(resolveCategoryQuery({ page: "9" }).page, 9);
    const state = categoryPaginationFromApi({ currentPage: 4, totalPages: 4 });
    assert.equal(state.currentPage, 4);
    assert.equal(categoryPaginationFromApi({ currentPage: 9, totalPages: 4 }).currentPage, 4);
  });

  it("EC-3: empty lettre or Toutes means the whole category", () => {
    assert.equal(resolveCategoryQuery({ lettre: "", page: "2" }).letter, null);
    assert.equal(resolveCategoryQuery({ lettre: "Toutes", page: "2" }).page, 2);
  });

  it("EC-4: an invalid lettre is ignored and the view returns to page 1", () => {
    assert.deepEqual(resolveCategoryQuery({ lettre: "AA", page: "3" }), {
      letter: null,
      page: 1
    });
    assert.deepEqual(resolveCategoryQuery({ lettre: "1", page: "2" }), {
      letter: null,
      page: 1
    });
  });

  it("EC-5: an empty letter view and an empty category do not share the same message", () => {
    assert.equal(emptyCategoryMessage("Q"), "Aucune fiche pour cette lettre.");
    assert.equal(emptyCategoryMessage(null), "Aucune fiche publiée.");
    const emptyLetter = categoryView(
      { categoryTotalElements: 793, letters: ["A"], articles: [] },
      "Q"
    );
    const emptyCategory = categoryView(
      { categoryTotalElements: 0, letters: [], articles: [] },
      null
    );
    assert.equal(emptyLetter.emptyMessage, "Aucune fiche pour cette lettre.");
    assert.equal(emptyLetter.showLetterIndex, true);
    assert.equal(emptyCategory.emptyMessage, "Aucune fiche publiée.");
    assert.equal(emptyCategory.showLetterIndex, false);
  });

  it("NFR-A1: letter index and pagination keep a visible focus ring and inactive controls are not links", () => {
    assert.equal(categoryLetterClass.includes("focus-visible:ring-2"), true);
    assert.equal(categoryLetterClass.includes("dark:focus-visible:ring-custom-clear-blue"), true);
    assert.equal(categoryPaginationClass.includes("focus-visible:ring-2"), true);
    assert.equal(categoryPaginationClass.includes("dark:focus-visible:ring-custom-clear-blue"), true);
    assert.equal(categoryCurrentPageClass.includes("font-semibold"), true);
    assert.equal(paginationControlKind(false), "disabled");
    assert.equal(paginationControlKind(true), "link");
  });

  it("NFR-A3: index and pagination text meet 4.5:1 in light and dark theme", () => {
    assert.equal(categoryLetterClass.includes("text-custom-grey"), true);
    assert.equal(categoryLetterClass.includes("bg-white"), true);
    assert.equal(categoryLetterClass.includes("dark:text-white"), true);
    assert.equal(categoryLetterClass.includes("dark:bg-gray-800"), true);
    assert.equal(contrastRatio(THEME_COLORS.customGrey, THEME_COLORS.white) >= 4.5, true);
    assert.equal(contrastRatio(THEME_COLORS.white, THEME_COLORS.gray800) >= 4.5, true);
  });
});
