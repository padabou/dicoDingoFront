import SearchPage from "./home";
import { getAllArticlesByType } from "@/lib/article/client";
import { getPublicGlossary } from "@/lib/glossary/client";
import { matchGlossaryEntries } from "@/lib/glossary/rules";

export async function generateMetadata({ searchParams }) {
  const { search } = await searchParams;
  const q = search?.trim();
  return {
    title: q ? `Recherche : ${q}` : "Recherche",
    description: q
      ? `Résultats de recherche ÉQUIDICO pour « ${q} ».`
      : "Recherchez une race, une discipline, du matériel ou un métier sur ÉQUIDICO.",
    alternates: { canonical: "/recherche" },
    robots: { index: false, follow: true }
  };
}

async function glossaryHitsFor(search) {
  const query = search?.trim();
  if (!query) return [];
  try {
    const glossary = await getPublicGlossary();
    return matchGlossaryEntries(glossary?.entries, query);
  } catch (error) {
    console.log(error);
    return [];
  }
}

export default async function searchResultPage({ searchParams }) {
  const { search } = await searchParams;
  const [articles, glossaryHits] = await Promise.all([
    search ? getAllArticlesByType(search, null, true) : Promise.resolve([]),
    glossaryHitsFor(search)
  ]);
  return <SearchPage articles={articles} glossaryHits={glossaryHits} search={search} />;
}

/** Short ISR for search results (queries vary; keep Data Cache light). */
export const revalidate = 300;
