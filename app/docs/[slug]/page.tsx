import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllArticles,
  getArticleBySlug,
  getAdjacentArticles,
} from "@/lib/docs/data";
import { DocsArticleClient } from "@/components/docs/DocsArticleClient";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const articles = getAllArticles();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticleBySlug(params.slug);

  if (!article) {
    return {
      title: "Article Not Found · Bridge3 Academy Documentation",
    };
  }

  return {
    title: `${article.title} · Bridge3 Academy Documentation`,
    description: article.summary,
    openGraph: {
      title: `${article.title} · Bridge3 Academy Documentation`,
      description: article.summary,
    },
  };
}

export default function DocArticlePage({ params }: Props) {
  const article = getArticleBySlug(params.slug);

  if (!article) {
    notFound();
  }

  const { prev, next } = getAdjacentArticles(article.slug);

  return <DocsArticleClient article={article} prev={prev} next={next} />;
}
