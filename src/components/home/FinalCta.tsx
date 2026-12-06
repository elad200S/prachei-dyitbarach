import { WHATSAPP_URL } from "@/lib/contact";

export default function FinalCta() {
  return (
    <section
      className="relative py-16 md:py-24 text-center px-6 bg-cover bg-center"
      style={{ backgroundImage: "url(/stock/blossom.jpg)" }}
    >
      <div className="absolute inset-0 bg-accent/80" />
      <div className="relative">
        <h2 className="font-serif text-white text-3xl sm:text-4xl">רוצים זר בעיצוב אישי?</h2>
        <p className="text-white/85 mt-4 max-w-md mx-auto">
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
