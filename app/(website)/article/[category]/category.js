import Container from "@/components/container";
import PostList from "@/components/postlist";
import CategoryLetterIndex from "@/components/CategoryLetterIndex";
import CategoryPagination from "@/components/CategoryPagination";
import AdBanner from "@/components/AdBanner";
import { AD_SLOTS, IN_FEED_ENABLED } from "@/lib/adsense";
import { categoryView } from "@/lib/categoryList";
import React from "react";
import ReactHtmlParser from "html-react-parser";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export default function Category({ type, category, letter }) {
  if (!type?.slug) {
    notFound();
  }

  const headerSrc = type?.banner || type?.picture;
  const headerAlt = type?.pictureAlt || type?.title || type?.name || "Catégorie";
  const view = categoryView(type?.articles, letter);
  const { showLetterIndex, activeLetter, articles } = view;

  return (
    <>
      <Container>
        {headerSrc ? (
          <div className="relative z-0 mx-auto mb-6 aspect-video max-w-4xl overflow-hidden lg:rounded-lg">
            <Image
              src={headerSrc}
              alt={headerAlt}
              loading="eager"
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        ) : null}
        <h1 className="text-brand-primary mt-2 text-3xl font-semibold tracking-tight text-custom-blue dark:text-white lg:text-4xl lg:leading-snug">
          {type?.title}
        </h1>
        {type?.intro && (
          <div className="article-body article-intro mt-5">
            {ReactHtmlParser(type.intro)}
          </div>
        )}
        {showLetterIndex ? (
          <CategoryLetterIndex
            category={category}
            letters={view.letters}
            activeLetter={activeLetter}
          />
        ) : null}
      </Container>
      <Container>
        <AdBanner slot={AD_SLOTS.banner} format="horizontal" className="mt-6" />
      </Container>
      <CategoryPagination category={category} letter={activeLetter} articles={type?.articles} />
      {type?.articles && (
        <Container>
          {view.emptyMessage ? (
            <p className="mt-10 text-center text-base text-custom-grey dark:text-white">
              {view.emptyMessage}
            </p>
          ) : (
            <div className="mt-10 grid gap-16 md:grid-cols-2 lg:gap-10 xl:grid-cols-4">
              {articles.map((article, index) => (
                <React.Fragment key={article.slug}>
                  <PostList article={article} aspect="square" />
                  {index === 3 && IN_FEED_ENABLED && (
                    <AdBanner
                      slot={AD_SLOTS.inFeed}
                      format="in-feed"
                      wrapped
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </Container>
      )}
      <CategoryPagination category={category} letter={activeLetter} articles={type?.articles} />
      <Container>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/article"
            className="relative inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 pl-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue dark:border-gray-500 dark:bg-gray-800 dark:text-gray-300"
          >
            <span>← Toutes les catégories</span>
          </Link>
          <Link
            href="/"
            className="relative inline-flex items-center gap-1 rounded-md border border-transparent px-3 py-2 text-sm font-medium text-gray-600 hover:text-custom-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue dark:text-gray-400"
          >
            <span>Accueil</span>
          </Link>
        </div>
      </Container>
    </>
  );
}
