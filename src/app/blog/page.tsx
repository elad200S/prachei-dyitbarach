import Link from "next/link";
import { articles } from "@/lib/articles";

export const metadata = {
  title: "מגזין הפרחים | טיפים, רעיונות ומדריכים | פרחי ד' יתברך",
  description: "טיפים לשמירה על פרחים, רעיונות למתנות ומדריכים מחנות הפרחים בחולון.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-serif text-3xl sm:text-4xl text-ink text-center mb-12">מגזין הפרחים</h1>
      <ul className="space-y-10">
        {articles.map((a) => (
          <li key={a.slug} className="border-b border-black/10 pb-10">
            <h2 className="font-serif text-2xl text-ink">
              <Link href={`/blog/${a.slug}`} className="hover:underline">
                {a.title}
              </Link>
            </h2>
            <p className="mt-3 text-ink/70 leading-7">{a.description}</p>
            <Link href={`/blog/${a.slug}`} className="inline-block mt-3 text-sm text-ink underline">
              לקריאה
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
