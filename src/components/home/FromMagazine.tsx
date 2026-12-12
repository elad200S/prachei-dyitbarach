import Link from "next/link";
import { articles } from "@/lib/articles";

export default function FromMagazine() {
  const latest = articles.slice(0, 3);

  return (
    <section className="bg-paper py-16 md:py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-serif text-3xl sm:text-4xl text-ink text-center">מהמגזין</h2>
        <p className="mt-3 text-ink/60 text-center">טיפים, רעיונות ומדריכים מעולם הפרחים</p>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {latest.map((a) => (
            <Link
              key={a.slug}
              href={`/blog/${a.slug}`}
              className="group flex flex-col border border-black/10 p-6 hover:border-accent transition-colors"
            >
              <h3 className="font-serif text-xl text-ink leading-snug group-hover:text-accent transition-colors">
                {a.title}
              </h3>
              <p className="mt-3 text-sm text-ink/65 leading-7 flex-1">{a.description}</p>
              <span className="mt-5 text-sm text-ink underline">לקריאה</span>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/blog" className="text-sm text-ink border-b border-ink/40 hover:border-ink transition-colors">
            לכל המאמרים
          </Link>
        </div>
      </div>
    </section>
  );
}
