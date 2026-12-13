/** Formatting shared by every place that shows CMS news and events. */
import type { CmsEvent, CmsPostListItem } from "./cms-types";

/** Formats a YYYY-MM-DD calendar date. Pinned to UTC so it never shifts by a day. */
function formatDate(date: string): string {
  const parsed = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

/** e.g. "March 3, 2027, 9:30 AM – 12:00 PM" */
function formatEventWhen(event: CmsEvent): string {
  const start =
    formatDate(event.startDate) +
    (event.startTime ? `, ${formatTime(event.startTime)}` : "");
  const end = [
    event.endDate && event.endDate !== event.startDate
      ? formatDate(event.endDate)
      : null,
    event.endTime ? formatTime(event.endTime) : null,
  ]
    .filter(Boolean)
    .join(", ");
  return end ? `${start} – ${end}` : start;
}

/** The date a reader cares about: when an event happens, or when news came out. */
export function postDate(post: CmsPostListItem): {
  label: string;
  dateTime: string;
} {
  return post.event
    ? { label: formatEventWhen(post.event), dateTime: post.event.startDate }
    : { label: formatDate(post.publishedDate), dateTime: post.publishedDate };
}

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

/** Plain-text excerpt source from CMS HTML. */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?])/g, "$1")
    .trim();
}

export function extractYouTubeId(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return parsed.pathname.slice(1) || null;
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      if (/^\/(embed|shorts)\//.test(parsed.pathname))
        return parsed.pathname.split("/")[2] || null;
    }
  } catch {
    // not a valid URL
  }
  return null;
}
