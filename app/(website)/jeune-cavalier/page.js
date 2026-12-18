import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactHtmlParser from "html-react-parser";
import Container from "@/components/container";
import Breadcrumb from "@/components/breadcrumb";
import { setBreadcrumb } from "@/components/serverContext";
import {
  getHubBySlug,
  groupHubSteps,
  hubItemCanonicalUrl,
  hubItemPath
} from "@/lib/hub/client";

const HUB_SLUG = "jeune-cavalier";

export const revalidate = 3600;

export async function generateMetadata() {
  const hub = await getHubBySlug(HUB_SLUG);
  if (!hub?.slug) {
    return { title: "Page introuvable" };
  }

  const title = hub.metaTitle || hub.h1Title || hub.title;
  const description = hub.metaDescription || hub.title;
  const canonical = `/${HUB_SLUG}`;
  const image = hub.picture || "/img/opengraph.jpg";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical,
      images: [
        {
          url: image,
          alt: hub.pictureAlt || hub.h1Title || hub.title || "ÉQUIDICO"
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    }
  };
}

export default async function JeuneCavalierPage() {
  const hub = await getHubBySlug(HUB_SLUG);
  if (!hub?.slug) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_URL || "https://equidico.fr";
  const hubUrl = `${siteUrl}/${HUB_SLUG}`;
  const items = Array.isArray(hub.items) ? hub.items : [];
  const steps = groupHubSteps(items);
  const fallbackPicture = `${process.env.NEXT_PUBLIC_PICTURE_PATH}${process.env.NEXT_PUBLIC_DEFAULT_PICTURE}`;
  const breadcrumbName = hub.titleBreadcrumb || hub.title || "Jeune cavalier";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Accueil",
          item: siteUrl
        },
        {
          "@type": "ListItem",
          position: 2,
          name: breadcrumbName,
          item: hubUrl
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: hub.h1Title || hub.title,
      description: hub.metaDescription || hub.title,
      url: hubUrl
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: items
        .map((item, index) => {
          const url = hubItemCanonicalUrl(item, siteUrl);
          if (!url) return null;
          return {
            "@type": "ListItem",
            position: index + 1,
            name: item.title,
            url
          };
        })
        .filter(Boolean)
    }
  ];

  setBreadcrumb([
    { name: "Accueil", item: siteUrl },
    { name: breadcrumbName, item: hubUrl }
  ]);

  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c")
        }}
      />
      <Breadcrumb />
      <Container>
        {hub.picture ? (
          <div className="relative z-0 mx-auto mb-6 aspect-video max-w-4xl overflow-hidden lg:rounded-lg">
            <Image
              src={hub.picture}
              alt={hub.pictureAlt || hub.h1Title || hub.title || "Jeune cavalier"}
              loading="eager"
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        ) : null}
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-custom-blue dark:text-white lg:text-4xl lg:leading-snug">
          {hub.h1Title || hub.title}
        </h1>
        {hub.intro ? (
          <div className="article-body article-intro mt-5">
            {ReactHtmlParser(hub.intro)}
          </div>
        ) : null}
      </Container>
      <Container>
        {steps.length === 0 ? (
          <p className="text-custom-grey dark:text-gray-300">
            Les fiches de ce parcours seront ajoutées prochainement.
          </p>
        ) : (
          <ol className="m-0 list-none space-y-12 p-0">
            {steps.map((step, stepIndex) => {
              const headingId = `hub-step-${stepIndex + 1}`;
              return (
                <li key={`${step.label}-${stepIndex}`}>
                  <h2
                    id={headingId}
                    className="mb-5 text-xl font-semibold tracking-tight text-custom-blue dark:text-white"
                  >
                    <span className="mr-2 text-custom-grey dark:text-gray-400">
                      {stepIndex + 1}.
                    </span>
                    {step.label || `Étape ${stepIndex + 1}`}
                  </h2>
                  <ul className="m-0 grid list-none grid-cols-1 gap-8 p-0 sm:grid-cols-2 xl:grid-cols-3">
                    {step.items.map((item) => {
                      const href = hubItemPath(item);
                      if (!href) return null;
                      const imageSrc = item.picture || fallbackPicture;
                      return (
                        <li key={item.slug || href}>
                          <Link
                            href={href}
                            className="group block no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-custom-blue focus-visible:ring-offset-2"
                          >
                            <span className="relative mb-3 block aspect-square overflow-hidden rounded-lg bg-custom-clear-blue">
                              <Image
                                src={imageSrc}
                                alt={item.pictureAlt || item.title || ""}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                className="object-cover"
                              />
                            </span>
                            <span className="block text-base font-medium leading-snug text-custom-blue group-hover:underline">
                              {item.title}
                            </span>
                            {item.intro ? (
                              <span className="mt-2 block text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                                {item.intro}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
}
