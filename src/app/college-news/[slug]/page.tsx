import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/cms";
import { extractYouTubeId, stripHtml } from "@/lib/news-format";
import { PostDetailClient } from "./PostDetailClient";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  const title = post.readMore?.title || post.title;
  const description =
    stripHtml(post.readMore?.content || post.content).slice(0, 160) ||
    `Read more about ${title} at BITS College.`;
  const youTubeId = extractYouTubeId(post.media.embedUrl);
  const image =
    post.media.type === "IMAGE"
      ? post.media.url
      : youTubeId && `https://i.ytimg.com/vi/${youTubeId}/hqdefault.jpg`;

  return {
    title,
    description,
    alternates: { canonical: `/college-news/${slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.publishedDate,
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

export default async function PostDetailPage({ params }: Props) {
  const { slug } = await params;
  // An outage throws to the error page; only a genuinely missing or unpublished
  // post is a 404, so search engines do not drop pages during downtime.
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  return <PostDetailClient post={post} />;
}
