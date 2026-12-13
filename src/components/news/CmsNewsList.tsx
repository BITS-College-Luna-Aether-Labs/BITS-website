"use client";

import { motion, useInView } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  MapPin,
  Newspaper,
} from "lucide-react";
import { YouTubePlayer } from "./YouTubePlayer";
import type { CmsPostListItem } from "@/lib/cms-types";
import { postDate, stripHtml } from "@/lib/news-format";

type Props = {
  /** Null when the CMS could not be reached. */
  posts: CmsPostListItem[] | null;
  emptyLabel: string;
  currentPage: number;
  /** One link per page, in order. */
  pageHrefs: string[];
};

const containerVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 1, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

function LocalVideo({
  src,
  title,
}: {
  src: string;
  title: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Near the viewport the browser fetches just enough to show the first frame.
  const isNear = useInView(videoRef, { once: true, margin: "200px" });
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!video.paused) {
      video.pause();
      return;
    }
    setIsStarting(true);
    video.play().catch(() => setIsStarting(false));
  };

  const onPlay = () => {
    document
      .querySelectorAll<HTMLVideoElement>("video[data-news-video]")
      .forEach((video) => {
        if (video !== videoRef.current) video.pause();
      });
    setIsVideoPlaying(true);
  };

  return (
    <>
      <video
        ref={videoRef}
        src={isNear ? `${src}#t=0.1` : undefined}
        data-news-video
        playsInline
        preload="metadata"
        className="h-full w-full cursor-pointer object-cover"
        title={title}
        onPlay={onPlay}
        onPlaying={() => setIsStarting(false)}
        onPause={() => setIsVideoPlaying(false)}
        onEnded={() => setIsVideoPlaying(false)}
        onClick={toggleVideo}
      />
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          toggleVideo();
        }}
        className={`group/video absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-all duration-200 ${
          isVideoPlaying
            ? "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"
            : "opacity-100"
        }`}
        aria-label={`${isVideoPlaying ? "Pause" : "Play"} ${title}`}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-bits-green/90 text-white shadow-lg transition-transform hover:scale-110">
          {isVideoPlaying ? (
            <Pause className="h-7 w-7 fill-current" />
          ) : (
            <Play className="ml-1 h-7 w-7 fill-current" />
          )}
        </span>
      </button>
      {isStarting && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/25">
          <span className="flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-sm font-medium text-white">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading video
          </span>
        </div>
      )}
    </>
  );
}

function CmsNewsCard({
  post,
  index,
}: {
  post: CmsPostListItem;
  index: number;
}) {
  const media = post.media;
  const hasImage = media.type === "IMAGE" && Boolean(media.url);
  const hasVideo = media.type === "VIDEO" && Boolean(media.url);
  const hasYoutube = media.type === "YOUTUBE" && Boolean(media.embedUrl);

  const excerpt = stripHtml(post.content);
  const date = postDate(post);
  const href = `/college-news/${post.slug}`;

  return (
    <motion.div variants={itemVariants}>
      <motion.div
        initial={{ y: 0, boxShadow: "0 4px 6px rgba(0, 0, 0, 0.08)" }}
        whileHover={{
          y: -6,
          boxShadow: "0 20px 25px rgba(0, 0, 0, 0.12)",
          transition: { duration: 0.25, ease: "easeOut" },
        }}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[var(--bits-surface)] shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover dark:border-gray-800 dark:shadow-none dark:ring-1 dark:ring-gray-800 dark:hover:ring-bits-green/30"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--bits-surface-muted)]">
          {hasYoutube ? (
            <YouTubePlayer embedUrl={media.embedUrl!} title={post.title} />
          ) : hasVideo ? (
            <LocalVideo src={media.url!} title={post.title} />
          ) : hasImage ? (
            <Image
              src={media.url!}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              loading={index < 1 ? "eager" : "lazy"}
              priority={index < 1}
              className="object-cover transition duration-500 group-hover:scale-110"
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-lime-50 to-slate-100 p-6 dark:from-gray-800 dark:to-gray-900">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-bits-green text-lg font-bold text-white">
                  {post.title.slice(0, 2).toUpperCase()}
                </div>
                <p className="mt-2 text-sm text-bits-muted">{post.title}</p>
              </div>
            </div>
          )}
          {post.event && (
            <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-pill bg-[var(--bits-green-solid)] px-3 py-1 text-xs font-semibold text-white">
              Event
            </span>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        <div className="flex flex-1 flex-col p-7">
          <div className="mb-3 inline-flex items-center gap-2">
            <svg
              className="h-4 w-4 text-bits-green"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <time
              dateTime={date.dateTime}
              className="text-sm font-semibold text-bits-green-dark dark:text-bits-green"
            >
              {date.label}
            </time>
          </div>

          <h2 className="break-words text-3xl font-bold text-bits-heading transition-colors duration-300 group-hover:text-bits-green">
            <Link href={href}>{post.title}</Link>
          </h2>

          {post.event?.location && (
            <p className="mt-2 flex items-center gap-2 text-sm text-bits-muted">
              <MapPin className="h-4 w-4 shrink-0 text-bits-green" aria-hidden />
              {post.event.location}
            </p>
          )}

          <p className="mt-3 line-clamp-4 text-base leading-relaxed text-bits-text">
            {excerpt}
          </p>

          <div className="mt-auto pt-6">
            <Link
              href={href}
              className="btn-outline-green inline-block transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <span className="sr-only">{post.title}: </span>
              Read More
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** First, last, and the pages around the current one; 0 marks a gap. */
function visiblePages(current: number, total: number): number[] {
  const pages: number[] = [];
  for (let page = 1; page <= total; page += 1) {
    if (page === 1 || page === total || Math.abs(page - current) <= 1) {
      pages.push(page);
    } else if (pages[pages.length - 1] !== 0) {
      pages.push(0);
    }
  }
  return pages;
}

const pageButton =
  "flex h-10 w-10 items-center justify-center rounded-xl text-sm font-medium transition";
const pageButtonIdle =
  "border border-slate-200 text-bits-text hover:border-bits-green hover:text-bits-green dark:border-gray-700 dark:hover:border-bits-green";

function Pagination({ current, hrefs }: { current: number; hrefs: string[] }) {
  if (hrefs.length <= 1) return null;

  const step = (page: number, label: string, icon: React.ReactNode) =>
    hrefs[page - 1] ? (
      <Link
        href={hrefs[page - 1]}
        aria-label={label}
        className={`${pageButton} ${pageButtonIdle}`}
      >
        {icon}
      </Link>
    ) : (
      <span aria-hidden className={`${pageButton} ${pageButtonIdle} pointer-events-none opacity-30`}>
        {icon}
      </span>
    );

  return (
    <nav
      className="mt-14 flex flex-wrap items-center justify-center gap-2"
      aria-label="News pagination"
    >
      {step(current - 1, "Previous page", <ChevronLeft className="h-5 w-5" />)}
      {visiblePages(current, hrefs.length).map((page, index) =>
        page === 0 ? (
          <span key={`gap-${index}`} className="px-1 text-bits-muted">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={hrefs[page - 1]}
            aria-current={page === current ? "page" : undefined}
            aria-label={`Page ${page}`}
            className={`${pageButton} ${
              page === current
                ? "bg-[var(--bits-green-solid)] text-white shadow-sm"
                : pageButtonIdle
            }`}
          >
            {page}
          </Link>
        ),
      )}
      {step(current + 1, "Next page", <ChevronRight className="h-5 w-5" />)}
    </nav>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Newspaper className="mb-4 h-12 w-12 text-bits-green/50" aria-hidden />
      <h2 className="text-xl font-semibold text-bits-heading">{title}</h2>
      <p className="mt-2 text-sm text-bits-muted">{body}</p>
    </div>
  );
}

export function CmsNewsList({
  posts,
  emptyLabel,
  currentPage,
  pageHrefs,
}: Props) {
  if (posts === null) {
    return (
      <Message
        title="News & Events is temporarily unavailable"
        body="Please try again in a few minutes."
      />
    );
  }

  if (posts.length === 0) {
    return (
      <Message
        title={`No ${emptyLabel} to show`}
        body="Check back soon for updates from BITS College."
      />
    );
  }

  return (
    <div>
      <motion.div
        key={pageHrefs[currentPage - 1]}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-10 sm:grid-cols-2"
      >
        {posts.map((post, index) => (
          <CmsNewsCard key={post.postId} post={post} index={index} />
        ))}
      </motion.div>

      <Pagination current={currentPage} hrefs={pageHrefs} />
    </div>
  );
}
