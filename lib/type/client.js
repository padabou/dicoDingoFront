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

export async function getTypeWithArticle(type, page, lettre) {
  try {
    const cache = categoryCache(type);
    const params = new URLSearchParams({
      withArticles: "true",
      page: String(page ? page : 1)
    });
    if (lettre) params.set("lettre", lettre);
    const request = `${process.env.NEXT_API_URL}/types/${type}?${params.toString()}`;
    const res = await fetch(request, {
      method: "GET",
      next: { revalidate: cache.revalidate, tags: cache.tags }
    });
    if (!res?.ok) {
      return [];
    }

    return res.json();
  } catch (error) {
    console.log(error);
    return [];
  }
}
