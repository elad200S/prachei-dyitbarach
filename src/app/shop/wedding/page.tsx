import Link from "next/link";
import { productTypes, weddingTypes } from "@/lib/data";

export const metadata = {
  title: "פרחים לחתונה | זרי כלה, קישוט רכב וזר לראש | פרחי ד' יתברך",
  description: "זרי כלה, קישוט רכב וזרים לראש לחתונה, בעיצוב אישי מחנות הפרחים בחולון.",
  alternates: { canonical: "/shop/wedding" },
};

export default function WeddingPage() {
  const subs = productTypes.filter((t) => (weddingTypes as readonly string[]).includes(t.slug));
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <h1 className="font-serif font-bold text-3xl sm:text-4xl text-ink text-center mb-10">מתחתנים</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {subs.map((t) => (
          <Link
            key={t.slug}
            href={`/shop/${t.slug}`}
            className="border border-black/10 py-10 text-center text-lg font-bold text-ink hover:border-accent hover:text-accent transition-colors"
          >
            {t.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
