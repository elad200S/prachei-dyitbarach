import type { Metadata } from "next";
import Link from "next/link";
import { categories, categoryIcons, services } from "@/lib/data";
import { getProducts } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import { JsonLd, breadcrumbJsonLd, itemListJsonLd } from "@/lib/jsonld";
import { WHATSAPP_URL } from "@/lib/contact";

export const dynamic = "force-dynamic";

const titles: Record<string, string> = {
  bouquets: "כל הזרים",
  ...Object.fromEntries(categories.map((c) => [c.slug, c.title])),
  ...Object.fromEntries(categoryIcons.map((c) => [c.slug, c.title])),
  ...Object.fromEntries(services.map((s) => [s.slug, s.title])),
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const title = titles[slug] ?? "קולקציה";
  return {
    title: `${title} | פרחי ד' יתברך - חולון`,
    description: `${title} מחנות הפרחים בחולון. פרחים טריים בעיצוב אישי ומשלוח עד הבית בחולון והסביבה.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const title = titles[slug] ?? "קולקציה";
  const products = await getProducts();
  const filtered = slug === "bouquets" ? products : products.filter((p) => p.category === slug);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "דף הבית", path: "/" },
          { name: "חנות", path: "/shop" },
          { name: title, path: `/category/${slug}` },
        ])}
      />
      {filtered.length > 0 && <JsonLd data={itemListJsonLd(title, filtered)} />}
      <div className="text-center mb-12">
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">{title}</h1>
        <div className="hidden w-16 mx-auto mt-4" />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-ink/70">הקולקציה הזו בדרך אלינו, אבל אפשר כבר להתאים זר אישית.</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 bg-ink text-white px-8 py-3 hover:bg-ink/85 transition-colors"
          >
            דברו איתנו בוואטסאפ
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}

      <div className="text-center mt-10">
        <Link href="/" className="text-sm text-ink hover:underline">
          חזרה לדף הבית
        </Link>
      </div>
    </div>
  );
}
