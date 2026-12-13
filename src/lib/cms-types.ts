export type CmsMediaType = "IMAGE" | "VIDEO" | "YOUTUBE";

export type CmsPostMedia = {
  type: CmsMediaType;
  mediaId: number | null;
  url: string | null;
  embedUrl: string | null;
  mimeType: string | null;
};

export type CmsReadMoreMedia = {
  position: number;
  type: CmsMediaType;
  mediaId: number | null;
  url: string | null;
  embedUrl: string | null;
  mimeType: string | null;
};

export type CmsReadMore = {
  title: string;
  content: string;
  media: CmsReadMoreMedia[];
  createdAt: string;
  updatedAt: string;
};

export type CmsPostType = "NEWS" | "EVENT";

/** Calendar date (YYYY-MM-DD) and 24-hour time (HH:MM), Addis Ababa local. */
export type CmsEvent = {
  startDate: string;
  startTime: string | null;
  endDate: string | null;
  endTime: string | null;
  location: string | null;
};

export type CmsPostListItem = {
  postId: number;
  type: CmsPostType;
  title: string;
  content: string;
  publishedDate: string;
  slug: string;
  hasReadMore: boolean;
  /** Set when type is "EVENT", otherwise null. */
  event: CmsEvent | null;
  media: CmsPostMedia;
  createdAt: string;
  updatedAt: string;
};

export type CmsPostDetail = CmsPostListItem & {
  readMore: CmsReadMore | null;
};

export type CmsPaginatedEnvelope<T> = {
  data: T;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  message: string;
};

export type CmsEnvelope<T> = {
  data: T;
  message: string;
};
