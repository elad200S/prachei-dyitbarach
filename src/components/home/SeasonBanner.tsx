import Link from "next/link";

const styles = ["/stock/tulip-pink.jpg", "/stock/tulip-striped.jpg", "/stock/tulip-red.jpg"];

function Thumbs({ className }: { className: string }) {
  return (
    <div className={className} aria-hidden>
      {styles.map((src) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt="" className="rounded-full border-2 border-white object-cover shadow-sm" />
      ))}
    </div>
  );
}

export default function SeasonBanner() {
  return (
    <section className="px-4 sm:px-10">
      <Link
        href="/shop/seasonal"
        className="relative overflow-hidden mx-auto max-w-7xl block py-8 px-6 text-center bg-cover bg-center"
        style={{ backgroundImage: "url(/stock/season-field.jpg)" }}
      >
        <div className="absolute inset-0 bg-accent-soft/85" />
        <Thumbs className="hidden md:flex absolute top-1/2 -translate-y-1/2 right-8 gap-2 [&>img]:h-20 [&>img]:w-20" />
        <p className="relative text-[11px] tracking-wide uppercase text-accent mb-2">זר העונה</p>
        <p className="relative font-serif font-bold text-2xl sm:text-3xl text-accent">זר טוליפנים רק החל מ-100 ₪</p>
        <Thumbs className="relative flex md:hidden justify-center gap-2 mt-4 [&>img]:h-12 [&>img]:w-12" />
      </Link>
    </section>
  );
}
