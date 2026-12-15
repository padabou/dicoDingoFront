import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

type RevalidateBody = {
  tag?: string;
  tags?: string[];
  path?: string;
};

/**
 * On-demand cache invalidation for CMS / admin publish hooks.
 *
 * POST /api-front/revalidate
 * Header: x-revalidate-secret: <REVALIDATE_SECRET>
 * Body: { tag?: string, tags?: string[], path?: string }
 *
 * Examples:
 *   { "tag": "article:pur-sang" }
 *   { "tags": ["homepage", "category:race"] }
 *   { "tag": "race:arabe", "path": "/article/race/arabe" }
 */
export async function POST(request: Request) {
  const secret = request.headers.get("x-revalidate-secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    console.error("unauthorized revalidate request - " + secret + " - " + process.env.REVALIDATE_SECRET);
    return NextResponse.json({ ok: false, reason: "unauthorized" }, { status: 401 });
  }

  let body: RevalidateBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid json" }, { status: 400 });
  }

  const tags = [
    ...(body.tag ? [body.tag] : []),
    ...(Array.isArray(body.tags) ? body.tags : [])
  ].filter((t): t is string => typeof t === "string" && t.length > 0);

  if (tags.length === 0 && !body.path) {
    return NextResponse.json(
      { ok: false, reason: "tag, tags or path required" },
      { status: 400 }
    );
  }

  // Next.js 16: second arg is a cacheLife profile or { expire }
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  if (typeof body.path === "string" && body.path.startsWith("/")) {
    revalidatePath(body.path);
  }

  return NextResponse.json({
    ok: true,
    revalidated: true,
    tags,
    path: body.path ?? null
  });
}
