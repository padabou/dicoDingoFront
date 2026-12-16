import Container from "@/components/container";
import PostList from "@/components/postlist";
import ArticlePagination from "@/components/ArticlePagination";
import AdBanner from "@/components/AdBanner";
import { AD_SLOTS, IN_FEED_ENABLED } from "@/lib/adsense";
import React from "react";
import ReactHtmlParser from "html-react-parser";
import Image from "next/image";
import { notFound } from "next/navigation";

export default function Category({ type, category }) {

    if (!type.slug) {
        notFound();
    }

  const headerSrc = type?.banner || type?.picture;
  const headerAlt = type?.pictureAlt || type?.title || type?.name || "Catégorie";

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
        <h1 className="text-brand-primary mt-2  text-3xl font-semibold tracking-tight text-custom-blue dark:text-white lg:text-4xl lg:leading-snug">
            {type?.title}
        </h1>
        {type?.intro && (
            <div className={'mt-5 text-custom-grey'}>
                {type.intro && ReactHtmlParser(type.intro)}
            </div>
        )}
        </Container>
        <Container>
          <AdBanner slot={AD_SLOTS.banner} format="horizontal" className="mt-6" />
        </Container>
        {type?.articles?.totalPages > 1 && (
            <ArticlePagination articles={type.articles} url={`/article/${category}?page=`} />
        )}
      {type?.articles?.articles && (
        <Container>

          <div className="mt-10 grid gap-16 md:grid-cols-2 lg:gap-10 xl:grid-cols-4 ">
            {type?.articles?.articles.map((article, index) => (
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

        </Container>
      )}
        {type?.articles?.totalPages > 1 && (
            <ArticlePagination articles={type?.articles}  url={`/article/${category}?page=`} />
        )}
        <Container>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
              href="/article"
              className="relative inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 pl-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue dark:border-gray-500 dark:bg-gray-800 dark:text-gray-300">
            <span>← Toutes les catégories</span>
          </a>
          <a
              href="/"
              className="relative inline-flex items-center gap-1 rounded-md border border-transparent px-3 py-2 text-sm font-medium text-gray-600 hover:text-custom-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue dark:text-gray-400">
            <span>Accueil</span>
          </a>
        </div>
      </Container>

    </>

)
  ;
}
