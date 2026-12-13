"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { extractYouTubeId } from "@/lib/news-format";

/** Shows the thumbnail and loads YouTube only once the visitor presses play. */
export function YouTubePlayer({ embedUrl, title }: { embedUrl: string; title: string }) {
  const [activated, setActivated] = useState(false);
  const videoId = extractYouTubeId(embedUrl);

  if (activated) {
    return (
      <iframe
        src={`${embedUrl}?rel=0&modestbranding=1&autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="h-full w-full"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActivated(true)}
      className="relative h-full w-full cursor-pointer"
      aria-label={`Play ${title}`}
    >
      {videoId ? (
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-lime-50 to-slate-100 dark:from-gray-800 dark:to-gray-900">
          <Play className="h-12 w-12 text-bits-green" />
        </div>
      )}
      <span className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-bits-green/90 text-white shadow-lg transition-transform hover:scale-110">
          <Play className="ml-1 h-7 w-7 fill-current" />
        </span>
      </span>
    </button>
  );
}
