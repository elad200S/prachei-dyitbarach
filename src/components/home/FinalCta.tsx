import { WHATSAPP_URL } from "@/lib/contact";

export default function FinalCta() {
  return (
    <section
      className="relative py-16 md:py-24 text-center px-6 bg-cover bg-center"
      style={{ backgroundImage: "url(/stock/blossom.jpg)" }}
    >
      <div className="relative">
        <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl [text-shadow:0_2px_12px_rgba(0,0,0,.55)]">רוצים זר בעיצוב אישי?</h2>
        <p className="text-white font-medium mt-4 max-w-md mx-auto [text-shadow:0_1px_3px_rgba(0,0,0,.7),0_0_14px_rgba(0,0,0,.55)]">
          נתאים לכם זר מיוחד בדיוק לפי האירוע, התקציב והסטייל שאתם מחפשים
        </p>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-8 bg-white text-accent px-9 py-3.5 hover:bg-neutral-100 transition-colors"
        >
          דברו איתנו בוואטסאפ
        </a>
      </div>
    </section>
  );
}
