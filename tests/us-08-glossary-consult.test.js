import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  filterGlossaryView,
  foldSortKey,
  glossaryDisplayTitle,
  glossaryImageSize,
  glossaryTermMatches,
  letterOfTerm,
  matchGlossaryEntries
} from "../lib/glossary/rules.js";
import {
  glossarySearchClearLabel,
  glossarySearchEmptyLabel,
  glossarySearchLabel,
  glossarySearchPlaceholder
} from "../lib/glossary/ui.js";
import { buildExploreLinks, buildNavbarMenus } from "../lib/navLinks.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const entries = [
  { id: "etrier", term: "étrier", kind: "term", definition: "Anneau" },
  { id: "galop", term: "galop", kind: "term", definition: "Allure" },
  { id: "galop-diplome", term: "Galop", kind: "term", definition: "Diplôme" },
  { id: "noeud", term: "nœud d'attache", kind: "term", definition: "Lien" },
  { id: "selle", term: "selle", kind: "term", definition: "Siège" },
  { id: "sellerie", term: "sellerie", kind: "term", definition: "Local" },
  { id: "casque", term: "casque", kind: "redirect", redirectToId: "bombe", redirectToTerm: "bombe" },
  { id: "bombe", term: "bombe", kind: "term", definition: "Protection", photoFallback: true }
];

const letters = ["B", "C", "E", "G", "N", "S"];

describe("US-08 glossary consultation", () => {
  it("folds accents, case, and œ before matching", () => {
    assert.equal(foldSortKey("Étrier"), "etrier");
    assert.equal(foldSortKey("nœud d'attache"), "noeud d'attache");
    assert.equal(letterOfTerm("nœud d'attache"), "N");
    assert.equal(glossaryTermMatches("étrier", "etrier"), true);
    assert.equal(glossaryTermMatches("nœud d'attache", "noeud"), true);
    assert.equal(glossaryTermMatches("selle", "SELLE"), true);
    assert.equal(glossaryTermMatches("sellerie", "selle"), true);
    assert.equal(glossaryTermMatches("galop", "galop"), true);
    assert.equal(glossaryTermMatches("Galop", "galop"), true);
    assert.equal(glossaryTermMatches("casque", "casque"), true);
    assert.equal(glossaryTermMatches("galop", "allure"), false);
    assert.equal(glossaryTermMatches("étrier", ""), false);
  });

  it("keeps matching terms in list order and drops letters without a match", () => {
    const selle = matchGlossaryEntries(entries, "selle").map((entry) => entry.id);
    assert.deepEqual(selle, ["selle", "sellerie"]);

    const galop = matchGlossaryEntries(entries, "galop");
    assert.deepEqual(
      galop.map((entry) => glossaryDisplayTitle(entry)),
      ["galop (allure)", "Galop (diplôme)"]
    );
    assert.equal(galop[0].term, "galop");
    assert.equal(galop[1].term, "Galop");

    const filtered = filterGlossaryView(entries, letters, "selle");
    assert.deepEqual(filtered.letters, ["S"]);
    assert.deepEqual(
      filtered.groups.flatMap((group) => group.entries.map((entry) => entry.id)),
      ["selle", "sellerie"]
    );
    assert.equal(filtered.empty, false);

    const missing = filterGlossaryView(entries, letters, "zzzz");
    assert.equal(missing.empty, true);
    assert.deepEqual(missing.letters, []);

    const cleared = filterGlossaryView(entries, letters, "");
    assert.equal(cleared.empty, false);
    assert.deepEqual(cleared.letters, letters);
    assert.equal(cleared.entries.length, entries.length);
  });

  it("shows galop titles without changing the stored term", () => {
    assert.equal(glossaryDisplayTitle({ id: "galop", term: "galop" }), "galop (allure)");
    assert.equal(glossaryDisplayTitle({ id: "galop-diplome", term: "Galop" }), "Galop (diplôme)");
    assert.equal(glossaryDisplayTitle({ id: "bombe", term: "bombe" }), "bombe");
  });

  it("keeps the fallback logo at 64 px and a term photo at 192 px", async () => {
    assert.equal(glossaryImageSize({ photoFallback: true }), 64);
    assert.equal(glossaryImageSize({ photoFallback: false }), 192);
    assert.equal(glossarySearchLabel, "Chercher un mot");
    assert.equal(glossarySearchPlaceholder, "étrier, galop, casque");
    assert.equal(glossarySearchClearLabel, "Effacer la recherche");
    assert.equal(glossarySearchEmptyLabel, "Aucun terme trouvé");

    const browser = await readFile(path.join(root, "components/GlossaryBrowser.js"), "utf8");
    assert.equal(browser.includes("glossaryImageSize"), true);
    assert.equal(browser.includes("h-16 w-16"), true);
    assert.equal(browser.includes("glossaryDisplayTitle"), true);
    assert.equal(browser.includes("La définition se lit sous"), true);
  });

  it("puts Glossaire on the main menu and keeps the footer link", () => {
    const shown = buildNavbarMenus([], { showGlossary: true });
    const glossaryItem = shown.leftmenu.find((item) => item.href === "/glossaire");
    assert.equal(glossaryItem?.label, "Glossaire");
    assert.equal(Boolean(glossaryItem?.children), false);
    const apprendre = shown.leftmenu.find((item) => item.label === "Apprendre");
    assert.equal((apprendre?.children || []).some((child) => child.title === "Glossaire"), false);
    assert.equal(
      buildExploreLinks([], { showGlossary: true }).some(
        (link) => link.path === "/glossaire" && link.title === "Glossaire"
      ),
      true
    );
  });
});
