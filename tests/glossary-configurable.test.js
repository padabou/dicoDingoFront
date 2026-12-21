import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { glossaryCache, REVALIDATE } from "../lib/cache.js";
import { contrastRatio, THEME_COLORS } from "../lib/contrast.js";
import {
  glossaryImageAlt,
  glossaryPageModel,
  groupGlossaryEntries,
  letterOfTerm
} from "../lib/glossary/rules.js";
import {
  glossaryDefinitionClass,
  glossaryFocusClass,
  glossaryLetterJumpLabel,
  glossaryLinkClass
} from "../lib/glossary/ui.js";
import { buildExploreLinks, buildNavbarMenus } from "../lib/navLinks.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const originalFetch = globalThis.fetch;

async function sourceFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === "tests") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await sourceFiles(full)));
    } else if (/\.(js|jsx|json)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function mockFetch(handler) {
  globalThis.fetch = async (url, init) => handler(String(url), init);
}

beforeEach(() => {
  process.env.NEXT_API_URL = "http://glossary.test";
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("configurable glossary front", () => {
  it("AC-2 FR-2: front source does not host glossary definitions or the local catalog", async () => {
    const files = await sourceFiles(root);
    const joined = files.map((file) => path.relative(root, file)).join("\n");
    assert.equal(joined.includes("lib/glossary/catalog.js"), false);
    assert.equal(joined.includes("glossary-definitions.json"), false);
    assert.equal(joined.includes("lib/glossary/targets.js"), false);

    const seedPath = path.join(root, "../dicoDingoBack/backend/src/main/resources/glossary-seed.json");
    try {
      await access(seedPath);
      const seed = JSON.parse(await readFile(seedPath, "utf8"));
      const definitions = (seed.entries || [])
        .map((entry) => entry.definition)
        .filter((definition) => typeof definition === "string" && definition.trim());
      assert.equal(definitions.length > 0, true);
      const sources = await Promise.all(files.map((file) => readFile(file, "utf8")));
      const hosted = sources.join("\n");
      for (const definition of definitions) {
        assert.equal(hosted.includes(definition), false);
      }
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }

    const model = glossaryPageModel({
      title: "Titre API",
      entries: [{ id: "bombe", term: "bombe", definition: "Définition API", kind: "term" }],
      letters: ["B"]
    });
    assert.equal(model.title, "Titre API");
    assert.equal(model.entries[0].definition, "Définition API");
  });

  it("AC-8 FR-16: nav and footer show Glossaire only when the public glossary is available", async () => {
    const { isPublicGlossaryAvailable } = await import("../lib/glossary/client.js");
    mockFetch(async () => ({
      status: 200,
      ok: true,
      json: async () => ({ entries: [{ id: "bombe" }] })
    }));
    assert.equal(await isPublicGlossaryAvailable(), true);

    mockFetch(async () => ({ status: 404, ok: false, json: async () => ({}) }));
    assert.equal(await isPublicGlossaryAvailable(), false);

    mockFetch(async () => {
      throw new Error("offline");
    });
    assert.equal(await isPublicGlossaryAvailable(), false);

    const hidden = buildNavbarMenus([], { showGlossary: false });
    const shown = buildNavbarMenus([], { showGlossary: true });
    const hiddenLabels = [...hidden.leftmenu, ...hidden.rightmenu].flatMap((item) => [
      item.label,
      ...(item.children || []).map((child) => child.title)
    ]);
    const shownPaths = [...shown.leftmenu, ...shown.rightmenu].flatMap((item) => [
      item.href,
      ...(item.children || []).map((child) => child.path)
    ]);
    assert.equal(hiddenLabels.includes("Glossaire"), false);
    assert.equal(shownPaths.includes("/glossaire"), true);
    assert.equal(
      shown.leftmenu.some((item) => item.label === "Glossaire" && item.href === "/glossaire" && !item.children),
      true
    );
    const apprendre = shown.leftmenu.find((item) => item.label === "Apprendre");
    assert.equal((apprendre?.children || []).some((child) => child.path === "/glossaire"), false);
    const footerHidden = buildExploreLinks([], { showGlossary: false }).map((link) => link.path);
    const footerShown = buildExploreLinks([], { showGlossary: true });
    assert.equal(footerHidden.includes("/glossaire"), false);
    assert.equal(footerShown.some((link) => link.path === "/glossaire" && link.title === "Glossaire"), true);

    const layout = await readFile(path.join(root, "app/(website)/layout.js"), "utf8");
    const navbar = await readFile(path.join(root, "components/navbar.js"), "utf8");
    const footer = await readFile(path.join(root, "components/footer.js"), "utf8");
    assert.equal(layout.includes("isPublicGlossaryAvailable"), true);
    assert.equal(layout.includes("showGlossary={showGlossary}"), true);
    assert.equal(navbar.includes("buildNavbarMenus(types, { showGlossary })"), true);
    assert.equal(footer.includes("buildExploreLinks(types, { showGlossary })"), true);
  });

  it("AC-33 NFR-C1: glossary fetch uses tag glossary and a revalidate window of at most 3600 seconds", async () => {
    const { getPublicGlossary } = await import("../lib/glossary/client.js");
    const cache = glossaryCache();
    assert.deepEqual(cache.tags, ["glossary"]);
    assert.equal(cache.revalidate <= 3600, true);
    assert.equal(REVALIDATE.glossary <= 3600, true);

    let seen;
    mockFetch(async (url, init) => {
      seen = { url, init };
      return { status: 200, ok: true, json: async () => ({ title: "Glossaire", entries: [] }) };
    });
    await getPublicGlossary();
    assert.equal(seen.url, "http://glossary.test/glossary");
    assert.equal(seen.init.next.revalidate, cache.revalidate);
    assert.deepEqual(seen.init.next.tags, ["glossary"]);
  });

  it("AC-5: accented initials fold under E and the page model keeps the API letter list", () => {
    assert.equal(letterOfTerm("écurie"), "E");
    const model = glossaryPageModel({
      title: "Glossaire",
      letters: ["E"],
      entries: [{ id: "ecurie", term: "écurie", kind: "term", definition: "Abri" }]
    });
    assert.deepEqual(model.letters, ["E"]);
    assert.equal(model.letters.includes("É"), false);
    assert.deepEqual(model.groups[0].entries.map((entry) => entry.id), ["ecurie"]);
  });

  it("AC-29: page and layout do not fall back to a local glossary", async () => {
    const { getPublicGlossary } = await import("../lib/glossary/client.js");
    mockFetch(async () => ({ status: 404, ok: false, json: async () => ({ definition: "locale" }) }));
    assert.equal(await getPublicGlossary(), null);
    assert.equal(glossaryPageModel(null), null);

    mockFetch(async () => ({ status: 500, ok: false, json: async () => ({}) }));
    await assert.rejects(() => getPublicGlossary(), /status 500/);

    const page = await readFile(path.join(root, "app/(website)/glossaire/page.js"), "utf8");
    assert.equal(page.includes("glossaryPageModel"), true);
    assert.equal(page.includes("notFound"), true);
    assert.equal(page.includes("loadPublishedGlossaryTargets"), false);
    assert.equal(page.includes("/articles/"), false);
  });

  it("AC-31 NFR-A3: definition and link colors meet 4.5:1 in light and dark theme", () => {
    assert.equal(glossaryDefinitionClass.includes("text-custom-grey"), true);
    assert.equal(glossaryDefinitionClass.includes("dark:text-white"), true);
    assert.equal(glossaryLinkClass.includes("text-custom-blue"), true);
    assert.equal(glossaryLinkClass.includes("dark:text-custom-clear-blue"), true);
    assert.equal(glossaryFocusClass.includes("focus-visible:ring-custom-blue"), true);
    assert.equal(glossaryFocusClass.includes("dark:focus-visible:ring-custom-clear-blue"), true);
    assert.equal(glossaryLetterJumpLabel, "Saut de lettres");
    assert.equal(contrastRatio(THEME_COLORS.customGrey, THEME_COLORS.white) >= 4.5, true);
    assert.equal(contrastRatio(THEME_COLORS.customBlue, THEME_COLORS.white) >= 4.5, true);
    assert.equal(contrastRatio(THEME_COLORS.white, THEME_COLORS.black) >= 4.5, true);
    assert.equal(contrastRatio(THEME_COLORS.customClearBlue, THEME_COLORS.black) >= 4.5, true);
  });

  it("NFR-A1: fallback photo alt is the logo label", () => {
    assert.equal(glossaryImageAlt({ photoFallback: true, term: "bombe" }), "Logo ÉQUIDICO");
    assert.equal(glossaryImageAlt({ photoFallback: false, photoAlt: "Bombe noire", term: "bombe" }), "Bombe noire");
    assert.equal(glossaryImageAlt({ term: "bombe" }), "bombe");
  });

  it("glossary grouping keeps a term whose letter is missing from the jump list", () => {
    const grouped = groupGlossaryEntries(
      [
        { id: "ecurie", term: "écurie" },
        { id: "digit", term: "12 poneys" }
      ],
      ["E"]
    );
    assert.deepEqual(grouped.groups[0].entries.map((entry) => entry.id), ["ecurie"]);
    assert.deepEqual(grouped.rest.map((entry) => entry.id), ["digit"]);
  });
});
