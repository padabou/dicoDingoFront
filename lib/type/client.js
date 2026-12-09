import { categoryCache, typesListCache } from "@/lib/cache";

export async function getAllTypes() {
  try {
    const cache = typesListCache();
    const res = await fetch(`${process.env.NEXT_API_URL}/types`, {
      method: "GET",
      next: { revalidate: cache.revalidate, tags: cache.tags }
    });
    if (!res?.ok) {
      return [];
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.log(error);
    return [];
  }
}

export async function getTypeWithArticle(type, page) {
  try {
    const cache = categoryCache(type);
    const request = `${process.env.NEXT_API_URL}/types/${type}?withArticles=${true}&page=${page ? page : 1}`;
    const res =
      (await fetch(request, {
        method: "GET",
        next: { revalidate: cache.revalidate, tags: cache.tags }
      })) || [];

    return res.json();
  } catch (error) {
    console.log(error);
    return [];
  }
}
