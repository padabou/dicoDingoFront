import { hubCache } from "@/lib/cache";

export async function getHubBySlug(slug) {
  if (!slug) {
    return null;
  }
  try {
    const cache = hubCache(slug);
    const res = await fetch(`${process.env.NEXT_API_URL}/hubs/${slug}`, {
      method: "GET",
      next: { revalidate: cache.revalidate, tags: cache.tags }
    });
    if (!res?.ok) {
      return null;
    }
    const data = await res.json();
    return data?.slug ? data : null;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export function hubItemPath(item) {
  const typeSlug =
    item?.typeSlug ||
    String(item?.type || "")
      .toLowerCase()
      .replace(/_/g, "-");
  if (!item?.slug || !typeSlug) {
    return null;
  }
  return `/article/${typeSlug}/${item.slug}`;
}

export function hubItemCanonicalUrl(item, siteUrl) {
  const path = hubItemPath(item);
  if (item?.url && /^https?:\/\//.test(item.url)) {
    return item.url;
  }
  if (item?.url && item.url.startsWith("/")) {
    return `${siteUrl}${item.url}`;
  }
  return path ? `${siteUrl}${path}` : null;
}

export function groupHubSteps(items) {
  const steps = [];
  for (const item of items || []) {
    const label = item?.stepLabel || "";
    const last = steps[steps.length - 1];
    if (last && last.label === label) {
      last.items.push(item);
    } else {
      steps.push({ label, items: [item] });
    }
  }
  return steps;
}
