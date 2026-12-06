import Link from "next/link";

export default function SeasonBanner() {
  return (
    <section className="px-4 sm:px-10">
      <Link
        href="/shop/seasonal"
        className="mx-auto max-w-7xl block bg-accent-soft py-8 px-6 text-center hover:brightness-95 transition-all"
      >
        <p className="text-[11px] tracking-wide uppercase text-accent mb-2">זר העונה</p>
        <p className="font-serif font-bold text-2xl sm:text-3xl text-accent">זר טוליפנים רק החל מ-100 ₪</p>
      </Link>
    </section>
  );
}
