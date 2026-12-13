/** Called by the CMS after content changes, so visitors see it right away. */
import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { CMS_CACHE_TAG } from "@/lib/cms";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: NextRequest) {
  const secret = process.env.CMS_REVALIDATE_SECRET;
  const provided = request.headers.get("authorization") ?? "";

  // Hashing first gives timingSafeEqual the equal-length inputs it requires.
  if (!secret || !timingSafeEqual(sha256(provided), sha256(`Bearer ${secret}`))) {
    return NextResponse.json({ error: true }, { status: 401 });
  }

  revalidateTag(CMS_CACHE_TAG);
  return NextResponse.json({ revalidated: true });
}
