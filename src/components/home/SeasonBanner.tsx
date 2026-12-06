import Link from "next/link";

export default function SeasonBanner() {
  return (
    <section className="px-4 sm:px-10">
      <Link
        href="/shop/seasonal"
        className="relative overflow-hidden mx-auto max-w-7xl block bg-accent-soft py-8 px-6 text-center hover:brightness-95 transition-all"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/categories/tulip-icon.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute top-1/2 -right-6 h-[170%] max-w-none -translate-y-1/2 opacity-20 md:opacity-40 mix-blend-multiply"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/categories/tulip-icon.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute top-1/2 -left-6 h-[170%] max-w-none -translate-y-1/2 -scale-x-100 opacity-20 md:opacity-40 mix-blend-multiply"
        />
        <p className="relative text-[11px] tracking-wide uppercase text-accent mb-2">זר העונה</p>
        <p className="relative font-serif font-bold text-2xl sm:text-3xl text-accent">זר טוליפנים רק החל מ-100 ₪</p>
      </Link>
    </section>
  );
}
