import { CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_URL, MAPS_URL } from "@/lib/contact";
import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="font-serif text-3xl sm:text-4xl text-ink mb-6">צור קשר</h1>
      <div className="hidden w-16 mx-auto mb-8" />
      <ul className="space-y-3 text-ink/80">
        <li>משה שרת 4, חולון</li>
        <li dir="ltr">{PHONE_DISPLAY}</li>
        <li dir="ltr">{CONTACT_EMAIL}</li>
      </ul>

      <div className="mt-8">
        <p className="text-[11px] tracking-wide uppercase text-ink/50 mb-3">שעות פעילות</p>
        <ul className="space-y-1 text-ink/80 text-sm">
          <li>א׳-ה׳: 09:30–15:00 ו-16:00–20:00</li>
          <li>ו׳: 08:00 עד שעה לפני כניסת השבת</li>
          <li>שבת: סגור</li>
        </ul>
      </div>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-8 bg-ink text-white px-8 py-3 hover:bg-ink/85 transition-colors"
      >
        שלחו לנו הודעה בוואטסאפ
      </a>

      <div className="mt-12 text-right">
        <h2 className="font-serif text-2xl text-ink mb-4 text-center">או השאירו פרטים ונחזור אליכם</h2>
        <div className="mx-auto max-w-md">
          <ContactForm />
        </div>
      </div>

      <div className="mt-10">
        <iframe
          title="המיקום שלנו במפה"
          src="https://maps.google.com/maps?q=%D7%9E%D7%A9%D7%94%20%D7%A9%D7%A8%D7%AA%204%2C%20%D7%97%D7%95%D7%9C%D7%95%D7%9F&output=embed"
          className="w-full h-64 border border-black/10"
          loading="lazy"
        />
        <a
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-3 text-[11px] tracking-wide uppercase text-ink/70 hover:text-ink transition-colors border-b border-ink/30"
        >
          פתח בגוגל מפות
        </a>
      </div>
    </div>
  );
}
