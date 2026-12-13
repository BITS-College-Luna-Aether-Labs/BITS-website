import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CmsNewsList } from "@/components/news/CmsNewsList";
import { tryGetPosts } from "@/lib/cms";
import type { CmsPostType } from "@/lib/cms-types";

export const metadata: Metadata = {
  title: "News & Events",
  description: "Latest news and upcoming events at BITS College.",
  alternates: { canonical: "/college-news" },
};

const ITEMS_PER_PAGE = 6;

type Filter = {
  param: string | null;
  label: string;
  emptyLabel: string;
  type?: CmsPostType;
};

const FILTERS: Filter[] = [
  { param: null, label: "All", emptyLabel: "news or events" },
  { param: "news", label: "News", emptyLabel: "news", type: "NEWS" },
  { param: "events", label: "Events", emptyLabel: "events", type: "EVENT" },
];

function listHref(param: string | null, page = 1): string {
  const query = new URLSearchParams();
  if (param) query.set("type", param);
  if (page > 1) query.set("page", String(page));
  return query.size > 0 ? `/college-news?${query}` : "/college-news";
}

async function NewsList({ filter, page }: { filter: Filter; page: number }) {
  const result = await tryGetPosts({
    type: filter.type,
    page,
    limit: ITEMS_PER_PAGE,
  });

  return (
    <CmsNewsList
      posts={result?.posts ?? null}
      emptyLabel={filter.emptyLabel}
      currentPage={page}
      pageHrefs={Array.from(
        { length: Math.ceil((result?.total ?? 0) / ITEMS_PER_PAGE) },
        (_, i) => listHref(filter.param, i + 1),
      )}
    />
  );
}

function ListSkeleton() {
  return (
    <div
      className="grid gap-10 sm:grid-cols-2"
      role="status"
      aria-label="Loading news and events"
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          className="h-[28rem] animate-pulse rounded-2xl bg-[var(--bits-surface-muted)]"
        />
      ))}
    </div>
  );
}

export default async function CollegeNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; type?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  const filter = FILTERS.find((f) => f.param === params.type) ?? FILTERS[0];

  return (
    <div className="min-h-screen bg-[var(--bits-page)] text-bits-heading">
      <div id="content">
        <section className="relative overflow-hidden bg-[var(--bits-surface)] pt-[72px] lg:pt-[80px]">
          <div className="absolute inset-0 bg-gradient-to-r from-lime-50 to-emerald-50 opacity-60 dark:from-gray-900 dark:to-gray-800 dark:opacity-40" />
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-lime-200 mix-blend-multiply opacity-20 blur-3xl dark:bg-bits-green/10 dark:opacity-30" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-emerald-200 mix-blend-multiply opacity-20 blur-3xl dark:bg-bits-green-dark/10 dark:opacity-30" />

          <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="text-center">
              <h1 className="text-4xl font-bold tracking-tight text-bits-heading sm:text-5xl lg:text-6xl">
                <span className="bg-gradient-to-r from-lime-700 to-emerald-700 bg-clip-text text-transparent dark:from-bits-green dark:to-bits-gold-light">
                  News & Events
                </span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-7 text-bits-text">
                Stay updated with the latest happenings at BITS College.
                Discover workshops, hackathons, achievements, and inspiring
                stories from our community.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <nav
            aria-label="Filter news and events"
            className="mb-10 flex justify-center gap-2"
          >
            {FILTERS.map((f) => (
              <Link
                key={f.label}
                href={listHref(f.param)}
                scroll={false}
                aria-current={f === filter ? "page" : undefined}
                className={`rounded-pill px-5 py-2 text-sm font-medium transition ${
                  f === filter
                    ? "bg-[var(--bits-green-solid)] text-white"
                    : "border border-slate-200 text-bits-text hover:border-bits-green hover:text-bits-green dark:border-gray-700"
                }`}
              >
                {f.label}
              </Link>
            ))}
          </nav>

          <Suspense key={`${filter.param}-${page}`} fallback={<ListSkeleton />}>
            <NewsList filter={filter} page={page} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
