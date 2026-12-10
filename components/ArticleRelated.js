import Image from "next/image";

function relatedHref(article) {
  const typePath = article?.type
    ? `${article.type.toLowerCase().replace("_", "-")}/`
    : "";
  return `/article/${typePath}${article?.slug}`;
}

export default function ArticleRelated({ articles }) {
  if (!articles?.length) {
    return null;
  }

  const fallbackPicture = `${process.env.NEXT_PUBLIC_PICTURE_PATH}${process.env.NEXT_PUBLIC_DEFAULT_PICTURE}`;

  return (
    <section
      aria-labelledby="article-related-heading"
      className="article-related mt-14 font-sans"
    >
      <h2
        id="article-related-heading"
        className="mb-6 text-xl font-semibold tracking-tight text-custom-blue"
      >
        À lire aussi
      </h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2 xl:grid-cols-4">
        {articles.map((article) => {
          const href = relatedHref(article);
          const imageSrc = article?.picture || fallbackPicture;

          return (
            <li key={article.slug}>
              <a
                href={href}
                className="group block no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue focus-visible:ring-offset-2"
              >
                <span className="relative mb-3 block aspect-square overflow-hidden rounded-lg bg-custom-clear-blue">
                  <Image
                    src={imageSrc}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                  />
                </span>
                <span className="block text-base font-medium leading-snug text-custom-blue group-hover:underline">
                  {article.title}
                </span>
                {article?.typeLabel ? (
                  <span className="mt-1 block text-sm text-gray-600 dark:text-gray-400">
                    {article.typeLabel}
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
