import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/lib/articles";
import { JsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/contact";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: `${article.title} | פרחי ד' יתברך`,
    description: article.description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { title: article.title, description: article.description, type: "article" },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const others = articles.filter((a) => a.slug !== slug);

  return (
    <article className="mx-auto max-w-2xl px-6 py-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "דף הבית", path: "/" },
          { name: "מגזין", path: "/blog" },
          { name: article.title, path: `/blog/${slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.description,
          datePublished: article.date,
          dateModified: article.date,
          inLanguage: "he",
          mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
          author: { "@id": `${SITE_URL}/#business` },
          publisher: { "@id": `${SITE_URL}/#business` },
        }}
      />
      <h1 className="font-serif text-3xl sm:text-4xl text-ink leading-snug">{article.title}</h1>
      <p className="mt-6 text-ink/75 leading-8">{article.intro}</p>

      {article.sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="font-serif text-xl text-ink mb-3">{s.heading}</h2>
          {s.paragraphs?.map((p) => (
            <p key={p} className="text-ink/75 leading-8 mb-3">
              {p}
            </p>
          ))}
          {s.list && (
            <ul className="list-disc pr-5 space-y-2 text-ink/75 leading-8">
              {s.list.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <div className="mt-12 text-center">
        <Link
          href={article.cta.href}
          className="inline-block bg-ink text-white px-8 py-3 hover:bg-ink/85 transition-colors"
        >
          {article.cta.text}
        </Link>
      </div>

      <div className="mt-14 border-t border-black/10 pt-8">
        <p className="text-sm text-ink/60 mb-3">עוד במגזין</p>
        <ul className="space-y-2">
          {others.map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`} className="text-ink underline">
                {a.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
