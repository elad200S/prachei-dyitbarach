import Link from "next/link";

export default function SeasonBanner() {
  return (
    <section className="px-4 sm:px-10">
      <Link
        href="/shop/seasonal"
        className="relative overflow-hidden mx-auto max-w-7xl block py-5 px-6 text-center bg-white"
        style={{
          backgroundImage: "url(/stock/tulip-bouquet.jpg)",
          backgroundRepeat: "repeat-x",
          backgroundSize: "auto 100%",
          backgroundPosition: "center",
          backgroundBlendMode: "multiply",
        }}
      >
        <div className="relative inline-block rounded-xl bg-white/90 px-5 sm:px-8 py-3 shadow-sm">
          <p className="text-[11px] tracking-wide uppercase text-accent mb-1">זר העונה</p>
          <p className="font-serif font-bold text-xl sm:text-3xl text-accent whitespace-nowrap">זר טוליפנים רק החל מ-100 ₪</p>
        </div>
      </Link>
    </section>
  );
}
