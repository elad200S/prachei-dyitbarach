import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, getCity } from "@/lib/cities";
import { deliveryZones } from "@/lib/data";
import { getProducts } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import { WHATSAPP_URL } from "@/lib/contact";
import { JsonLd, breadcrumbJsonLd } from "@/lib/jsonld";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getCity(slug);
  if (!city) return {};
  return {
    title: `משלוח פרחים ${city.prefixed} | זרים בעיצוב אישי | פרחי ד' יתברך`,
    description: `משלוח פרחים ${city.prefixed} מחנות בוטיק בחולון. זרים טריים בעיצוב אישי, שליח עד הבית ועטיפה מוקפדת. הזמנה באתר או בוואטסאפ.`,
    alternates: { canonical: `/flowers/${slug}` },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: slug } = await params;
  const city = getCity(slug);
  if (!city) notFound();

  const zone = deliveryZones.find((z) => z.city === city.name);
  const all = await getProducts();
  const featured = [...all.filter((p) => p.bestSeller), ...all.filter((p) => !p.bestSeller)].slice(0, 8);

  const faq = zone
    ? [
        {
          q: `כמה עולה משלוח פרחים ${city.prefixed}?`,
          a: zone.cost === 0 ? `המשלוח ${city.prefixed} ללא עלות.` : `עלות המשלוח ${city.prefixed} היא ${zone.costLabel}.`,
        },
        {
          q: `תוך כמה זמן מגיע הזר ${city.prefixed}?`,
          a: `זמן האספקה ${city.prefixed}: ${zone.time}.`,
        },
        {
          q: "איך מזמינים?",
          a: "בוחרים זר באתר ומשלימים הזמנה, או כותבים לנו בוואטסאפ ונעצב זר אישי לפי הבקשה.",
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "דף הבית", path: "/" },
          { name: `משלוח פרחים ${city.prefixed}`, path: `/flowers/${slug}` },
        ])}
      />
      {faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}

      <div className="mx-auto max-w-2xl text-center mb-12">
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">משלוח פרחים {city.prefixed}</h1>
        <p className="mt-6 text-ink/75 leading-8">{city.intro}</p>
        <p className="mt-4 text-ink/75 leading-8">{city.occasions}</p>
        {zone && (
          <p className="mt-6 text-sm text-ink">
            {zone.costLabel} · {zone.time}
          </p>
        )}
      </div>

      <h2 className="font-serif text-2xl text-ink text-center mb-8">זרים שאפשר להזמין {city.prefixed}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {featured.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
      <div className="text-center mt-8">
        <Link href="/shop" className="text-sm text-ink hover:underline">
          לכל המוצרים בחנות
        </Link>
      </div>

      {faq.length > 0 && (
        <section className="mx-auto max-w-2xl mt-16">
          <h2 className="font-serif text-2xl text-ink text-center mb-6">שאלות נפוצות</h2>
          <dl className="space-y-5">
            {faq.map((f) => (
              <div key={f.q}>
                <dt className="text-ink font-medium">{f.q}</dt>
                <dd className="text-ink/70 mt-1 leading-7">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="text-center mt-12">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-ink text-white px-8 py-3 hover:bg-ink/85 transition-colors"
        >
          דברו איתנו בוואטסאפ
        </a>
        <p className="mt-8 text-sm text-ink/60">
          משלוחים גם ל:{" "}
          {cities
            .filter((c) => c.slug !== slug)
            .map((c, i) => (
              <span key={c.slug}>
                {i > 0 && " · "}
                <Link href={`/flowers/${c.slug}`} className="underline hover:text-ink">
                  {c.name}
                </Link>
              </span>
            ))}
        </p>
      </div>
    </div>
  );
}
