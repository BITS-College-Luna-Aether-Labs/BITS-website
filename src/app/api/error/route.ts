/** Collects client-side error reports sent via sendBeacon and logs them server-side */
import { NextRequest } from "next/server";

const MAX_LENGTH = 8_000;
// Anyone can call this, so cap how fast it can fill the logs.
const MAX_PER_MINUTE = 60;
let windowStart = 0;
let count = 0;

export async function POST(request: NextRequest) {
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    count = 0;
  }
  count += 1;

  const length = Number(request.headers.get("content-length") ?? Infinity);

  if (count <= MAX_PER_MINUTE && length <= MAX_LENGTH) {
    const text = await request.text();
    // Stringified so line breaks in the report cannot forge other log lines.
    console.error("[client-error]", JSON.stringify(text.slice(0, MAX_LENGTH)));
  }

  return new Response(null, { status: 204 });
}
