import { homepageCache } from "@/lib/cache";

export async function getHomeData() {
  const cache = homepageCache();
  const res =
    (await fetch(`${process.env.NEXT_API_URL}/home`, {
      method: "GET",
      next: { revalidate: cache.revalidate, tags: cache.tags }
    })) || [];

  return res.json();
}
