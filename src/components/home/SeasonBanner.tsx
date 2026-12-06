import Link from "next/link";

export default function SeasonBanner() {
  return (
    <section className="px-4 sm:px-10">
      <Link
        href="/shop/seasonal"
        className="relative overflow-hidden mx-auto max-w-7xl block py-8 px-6 text-center bg-cover"
        style={{ backgroundImage: "url(/stock/tulip-bouquet.jpg)", backgroundPosition: "center 30%" }}
      >
        <div className="absolute inset-0 bg-white/75" />
        <p className="relative text-[11px] tracking-wide uppercase text-accent mb-2">זר העונה</p>
        <p className="relative font-serif font-bold text-xl sm:text-3xl text-accent whitespace-nowrap">זר טוליפנים רק החל מ-100 ₪</p>
      </Link>
    </section>
  );
}
