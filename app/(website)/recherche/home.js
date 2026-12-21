import Link from "next/link";
import Container from "@/components/container";
import PostList from "@/components/postlist";
import { glossaryDisplayTitle } from "@/lib/glossary/rules";
import {
  glossaryDefinitionClass,
  glossaryFocusClass,
  glossaryLinkClass
} from "@/lib/glossary/ui";

export default function SearchPage({ articles, glossaryHits = [], search }) {
  const hits = Array.isArray(glossaryHits) ? glossaryHits : [];
  const ficheCount = articles?.articles?.length || 0;
  const hasResults = hits.length > 0 || ficheCount > 0;

  return (
    <>
      <Container>
        <h1 className="mb-4 text-4xl font-extrabold leading-none tracking-tight text-custom-grey md:text-5xl lg:text-6xl dark:text-white">
          Votre recherche
        </h1>
        <div>
          Vous avez demandé les pages qui concernent : &quot;{search}&quot;
        </div>

        {hits.length > 0 ? (
          <section className="mt-10" aria-labelledby="glossary-results-title">
            <h2 id="glossary-results-title" className="text-2xl font-semibold text-custom-blue dark:text-white">
              Glossaire
            </h2>
            <ul className="mt-4 list-none space-y-6 p-0">
              {hits.map((entry) => (
                <li key={entry.id}>
                  <p className="text-sm font-medium text-custom-grey dark:text-white">Glossaire</p>
                  <h3 className="mt-1 text-xl font-semibold">
                    <Link
                      href={`/glossaire#${entry.id}`}
                      className={`${glossaryLinkClass} ${glossaryFocusClass}`}
                    >
                      {glossaryDisplayTitle(entry)}
                    </Link>
                  </h3>
                  {entry.kind === "redirect" ? (
                    <p className={`mt-2 ${glossaryDefinitionClass}`}>
                      La définition se lit sous {entry.redirectToTerm}.
                    </p>
                  ) : (
                    <p className={`mt-2 ${glossaryDefinitionClass}`}>{entry.definition}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {ficheCount > 0 ? (
          <div className="mt-10 grid gap-10 md:grid-cols-2 lg:gap-10 xl:grid-cols-3 ">
            {articles.articles.map((article) => (
              <PostList key={article.slug} article={article} aspect="square" />
            ))}
          </div>
        ) : null}

        {hasResults ? null : (
          <p className="mt-10 text-center text-lg text-gray-700 dark:text-gray-300">
            Aucun résultat pour cette recherche. Essayez un autre mot-clé ou parcourez les catégories.
          </p>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            href="/"
            className="relative inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 pl-4 text-sm font-medium text-gray-600 hover:bg-gray-50 focus:z-20 disabled:pointer-events-none disabled:opacity-40 dark:border-gray-500 dark:bg-gray-800 dark:text-gray-300"
          >
            <span>Page d&apos;accueil</span>
          </Link>
        </div>
      </Container>
    </>
  );
}
