import { categoryCache, contentCache, searchCache } from "@/lib/cache";

export async function getAllArticlesByType(search, type, lightResult) {
  try {
    const request = search
      ? `${process.env.NEXT_API_URL}/articles?search=${search}`
      : `${process.env.NEXT_API_URL}/articles?type=${type}&lightResult=${lightResult}`;

    const next = search ? searchCache() : categoryCache(type);

    const res =
      (await fetch(request, {
        method: "GET",
        next: { revalidate: next.revalidate, ...(next.tags ? { tags: next.tags } : {}) }
      })) || [];

    return res.json();
  } catch (error) {
    console.log(error);
    return [];
  }
}

export async function getArticleBySlugAndType(slug, type) {
  try {
    const cache = contentCache(type, slug);
    const res =
      (await fetch(`${process.env.NEXT_API_URL}/articles/${slug}/${type}`, {
        method: "GET",
        next: { revalidate: cache.revalidate, tags: cache.tags }
      })) || [];

    return res.json();
  } catch (error) {
    console.log(error);
    return [];
  }
}
