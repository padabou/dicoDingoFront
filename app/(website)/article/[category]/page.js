import CategoryPage from "./category";
import { setBreadcrumb } from "@/components/serverContext";
import Breadcrumb from "@/components/breadcrumb";
import { getTypeWithArticle } from "@/lib/type/client";
import { categoryPageMetadata, resolveCategoryQuery } from "@/lib/categoryList";

export async function generateMetadata({ params }) {
  const { category } = await params;
  const type = await getTypeWithArticle(category.toUpperCase().replace("-", "_"));
  return categoryPageMetadata(category, type);
}

export default async function CategoryIndex({ params, searchParams }) {
  const { category } = await params;
  const query = await searchParams;
  const view = resolveCategoryQuery({ lettre: query?.lettre, page: query?.page });
  const type = await getTypeWithArticle(
    category.toUpperCase().replace("-", "_"),
    view.page,
    view.letter
  );

  const jsonLd = [{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Accueil",
        "item": `${process.env.NEXT_PUBLIC_URL}`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Articles",
        "item": `${process.env.NEXT_PUBLIC_ARTICLE_URL}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": type.titleBreadcrumb,
        "item": `${process.env.NEXT_PUBLIC_ARTICLE_URL}/${category}`
      }
    ]
  }];
  setBreadcrumb(jsonLd[0].itemListElement);
  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c")
        }}
      />
      <Breadcrumb />

      <CategoryPage type={type} category={category} letter={view.letter} />
    </section>
  );
}

export const revalidate = 3600;
