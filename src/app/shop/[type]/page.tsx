import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { productTypes } from "@/lib/data";
import { getProducts } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import { JsonLd, breadcrumbJsonLd, itemListJsonLd } from "@/lib/jsonld";
import { WHATSAPP_URL } from "@/lib/contact";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const productType = productTypes.find((t) => t.slug === type);
  if (!productType) return {};
  return {
    title: `${productType.title} | פרחי ד' יתברך - חולון`,
    description: `${productType.title} בעיצוב אישי מחנות הפרחים בחולון. פרחים טריים ומשלוח עד הבית בחולון והסביבה.`,
    alternates: { canonical: `/shop/${type}` },
  };
}

export default async function ProductTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const productType = productTypes.find((t) => t.slug === type);
  if (!productType) notFound();

  const products = await getProducts();
  const filtered = products.filter((p) => p.productType === type);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "דף הבית", path: "/" },
          { name: "חנות", path: "/shop" },
          { name: productType.title, path: `/shop/${type}` },
        ])}
      />
      {filtered.length > 0 && <JsonLd data={itemListJsonLd(productType.title, filtered)} />}
      <div className="text-center mb-12">
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">{productType.title}</h1>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-ink/70">הקטגוריה הזו בדרך אלינו, אבל אפשר כבר להתאים זר אישית.</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 rounded-lg bg-accent text-white px-8 py-3 hover:brightness-110 transition-all"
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
        <Link href="/shop" className="text-sm text-accent hover:underline">
          לכל המוצרים (עם סינון מתקדם)
        </Link>
      </div>
    </div>
  );
}
