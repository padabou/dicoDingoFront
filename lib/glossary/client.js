import { glossaryCache } from "@/lib/cache";

export async function getPublicGlossary() {
  const cache = glossaryCache();
  const res = await fetch(`${process.env.NEXT_API_URL}/glossary`, {
    method: "GET",
    next: { revalidate: cache.revalidate, tags: cache.tags }
  });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Glossary request failed with status ${res.status}`);
  }
  return res.json();
}

export async function isPublicGlossaryAvailable() {
  try {
    const glossary = await getPublicGlossary();
    return Boolean(glossary?.entries);
  } catch (error) {
    console.log(error);
    return false;
  }
}
