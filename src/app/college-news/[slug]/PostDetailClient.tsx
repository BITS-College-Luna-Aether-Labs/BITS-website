"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { YouTubePlayer } from "@/components/news/YouTubePlayer";
import type { CmsPostDetail, CmsPostMedia, CmsReadMoreMedia } from "@/lib/cms-types";
import { postDate } from "@/lib/news-format";

function MediaBlock({
  media,
  title,
  isMain = false,
}: {
  media: CmsPostMedia | CmsReadMoreMedia;
  title: string;
  isMain?: boolean;
}) {
  if (media.type === "YOUTUBE" && media.embedUrl) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-card">
        <YouTubePlayer embedUrl={media.embedUrl} title={title} />
      </div>
    );
  }

  if (media.type === "VIDEO" && media.url) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-card">
        <video
          src={media.url}
          controls
          playsInline
          className="h-full w-full object-cover"
          title={title}
        />
      </div>
    );
  }

  if (media.type === "IMAGE" && media.url) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[var(--bits-surface-muted)] shadow-card">
        <Image
          src={media.url}
          alt={title}
          fill
          priority={isMain}
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover"
          unoptimized
        />
      </div>
    );
  }

  return null;
}

export function PostDetailClient({ post }: { post: CmsPostDetail }) {
  const displayTitle = post.readMore?.title || post.title;
  const displayContent = post.readMore?.content || post.content;
  const moreMedia = post.readMore?.media ?? [];
  const date = postDate(post);

  return (
    <article className="min-h-screen bg-[var(--bits-page)] pb-24 pt-[72px] lg:pt-[80px]">
      <header className="relative overflow-hidden bg-[var(--bits-surface)] py-12 sm:py-16">
        <div className="absolute inset-0 bg-gradient-to-r from-lime-50 to-emerald-50 opacity-60 dark:from-gray-900 dark:to-gray-800 dark:opacity-40" />
        <div className="relative mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/college-news"
            className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-bits-muted transition hover:text-bits-green"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to News & Events
          </Link>

          <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-bits-green-dark dark:text-bits-green">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-bits-green" aria-hidden />
              <time dateTime={date.dateTime}>{date.label}</time>
            </span>
            {post.event?.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-bits-green" aria-hidden />
                {post.event.location}
              </span>
            )}
          </div>

          <h1 className="break-words text-3xl font-extrabold tracking-tight text-bits-heading sm:text-4xl lg:text-5xl">
            {displayTitle}
          </h1>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mb-12">
          <MediaBlock media={post.media} title={displayTitle} isMain />
        </div>

        {/* Sanitized by the CMS when it was saved; CSP blocks inline scripts. */}
        <div
          className="cms-content"
          dangerouslySetInnerHTML={{ __html: displayContent }}
        />

        {moreMedia.length > 0 && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {moreMedia.map((item, idx) => (
              <MediaBlock
                key={item.position}
                media={item}
                title={`${displayTitle} - ${idx + 2}`}
              />
            ))}
          </div>
        )}

        <div className="mt-16 border-t border-slate-200 pt-8 dark:border-gray-800">
          <Link
            href="/college-news"
            className="btn-outline-green inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            View all News & Events
          </Link>
        </div>
      </div>
    </article>
  );
}
