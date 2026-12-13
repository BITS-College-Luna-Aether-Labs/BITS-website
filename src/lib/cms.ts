/**
 * CMS API client, server-side only.
 *
 * All news and events come from the BITS CMS, which only ever returns
 * published content here. Responses are cached under one tag: the CMS calls
 * /api/revalidate whenever something changes, so edits show up on the next page
 * view. REVALIDATE_SECONDS is the fallback if that call never arrives.
 */
import type {
  CmsEnvelope,
  CmsPaginatedEnvelope,
  CmsPostDetail,
  CmsPostListItem,
  CmsPostType,
} from "./cms-types";

export const CMS_CACHE_TAG = "cms";
const REVALIDATE_SECONDS = 60;
const FETCH_TIMEOUT_MS = 5_000;
const MAX_PAGE_SIZE = 50; // enforced by the CMS

export function getCmsApiUrl(): string {
  return (process.env.CMS_API_URL || "http://localhost:3000").replace(/\/$/, "");
}

class CmsError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "CmsError";
    this.status = status;
    this.code = code;
  }
}

async function cmsFetch<T>(path: string): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${getCmsApiUrl()}${path}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: [CMS_CACHE_TAG] },
    });
  } catch (error) {
    throw new CmsError(
      502,
      "CMS_UNREACHABLE",
      error instanceof Error ? error.message : "CMS is unreachable",
    );
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      code?: string;
      message?: string;
    } | null;
    throw new CmsError(
      res.status,
      body?.code ?? "CMS_ERROR",
      body?.message ?? `CMS returned ${res.status}`,
    );
  }

  return (await res.json()) as T;
}

// Media URLs arrive as /api/media/:id and are left relative on purpose: this
// site proxies that path (src/app/api/media/[id]), so visitors' browsers never
// need to reach the CMS host and the CSP can stay on 'self'.

export async function getPosts({
  type,
  when,
  page = 1,
  limit = 6,
}: {
  type?: CmsPostType;
  when?: "upcoming" | "past";
  page?: number;
  limit?: number;
} = {}): Promise<{ posts: CmsPostListItem[]; total: number }> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (type) params.set("type", type);
  if (when) params.set("when", when);

  const res = await cmsFetch<CmsPaginatedEnvelope<CmsPostListItem[]>>(
    `/api/posts?${params}`,
  );

  return { posts: res.data, total: res.pagination.total };
}

/** Same as getPosts, but null instead of throwing when the CMS is unavailable. */
export async function tryGetPosts(options: Parameters<typeof getPosts>[0]) {
  try {
    return await getPosts(options);
  } catch (error) {
    console.error(
      `[CMS] Could not load posts: ${error instanceof Error ? error.message : error}`,
    );
    return null;
  }
}

/** Null when there is no published post with this slug. Throws on an outage. */
export async function getPostBySlug(
  slug: string,
): Promise<CmsPostDetail | null> {
  try {
    const res = await cmsFetch<CmsEnvelope<CmsPostDetail>>(
      `/api/posts/${encodeURIComponent(slug)}`,
    );
    return res.data;
  } catch (error) {
    if (error instanceof CmsError && error.status === 404) return null;
    throw error;
  }
}

export async function getAllPosts(): Promise<CmsPostListItem[]> {
  const all: CmsPostListItem[] = [];

  for (let page = 1; ; page += 1) {
    const { posts, total } = await getPosts({ page, limit: MAX_PAGE_SIZE });
    all.push(...posts);
    if (posts.length === 0 || all.length >= total) return all;
  }
}
