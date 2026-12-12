import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_URL, MAPS_URL, GOOGLE_REVIEW_URL } from "@/lib/contact";
import Logo from "./Logo";
import { productTypes } from "@/lib/data";
import { articles } from "@/lib/articles";

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-paper text-ink border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 py-20 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12">
        <div>
          <div className="mb-4">
            <Logo iconSize={44} textClassName="font-serif text-xl text-accent whitespace-nowrap" />
          </div>
          <p className="text-sm leading-6 text-ink/60">
            זרים בעיצוב אישי עם משלוח עד הבית בחולון והסביבה.
          </p>
          <div className="flex gap-4 mt-6">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="אינסטגרם" className="text-ink/70 hover:text-ink transition-colors">
              <InstagramIcon />
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="וואטסאפ" className="text-ink/70 hover:text-ink transition-colors">
              <MessageCircle size={18} strokeWidth={1.4} />
            </a>
          </div>
        </div>

        <div>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">אזורי משלוח</p>
          <ul className="space-y-2 text-sm text-ink/70">
            <li><Link href="/flowers/holon" className="hover:text-ink transition-colors">חולון</Link></li>
            <li><Link href="/flowers/bat-yam" className="hover:text-ink transition-colors">בת ים</Link></li>
            <li><Link href="/flowers/rishon-lezion" className="hover:text-ink transition-colors">ראשון לציון</Link></li>
            <li><Link href="/flowers/tel-aviv" className="hover:text-ink transition-colors">תל אביב (בתוספת תשלום)</Link></li>
          </ul>
          <Link href="/delivery" className="inline-block mt-4 text-[11px] tracked-xs uppercase text-ink/70 hover:text-ink transition-colors border-b border-ink/30">
            מידע מלא על משלוחים
          </Link>
        </div>

        <div>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">שעות פעילות</p>
          <ul className="space-y-2 text-sm text-ink/70">
            <li>א׳-ה׳: 09:30–15:00 ו-16:00–20:00</li>
            <li>ו׳: 08:00 עד שעה לפני כניסת השבת</li>
            <li>שבת: סגור</li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">צור קשר</p>
          <ul className="space-y-2 text-sm text-ink/70">
            <li>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">
                משה שרת 4, חולון
              </a>
            </li>
            <li dir="ltr" className="text-right">{PHONE_DISPLAY}</li>
            <li dir="ltr">{CONTACT_EMAIL}</li>
          </ul>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-[11px] tracked-xs uppercase text-ink/70 hover:text-ink transition-colors border-b border-ink/30"
          >
            ⭐ השאירו לנו ביקורת בגוגל
          </a>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mt-6 mb-2">אמצעי תשלום</p>
          <p className="text-sm text-ink/70">ביט · תיאום תשלום בוואטסאפ</p>
        </div>
      </div>

      <div className="border-t border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">המיקום שלנו</p>
          <iframe
            title="המיקום שלנו במפה"
            src="https://maps.google.com/maps?q=%D7%9E%D7%A9%D7%94%20%D7%A9%D7%A8%D7%AA%204%2C%20%D7%97%D7%95%D7%9C%D7%95%D7%9F&output=embed"
            className="w-full h-56 border border-black/10"
            loading="lazy"
          />
        </div>
      </div>

      <div className="border-t border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">החנות</p>
            <ul className="space-y-2 text-sm text-ink/70">
              <li><Link href="/shop" className="hover:text-ink transition-colors">כל המוצרים</Link></li>
              <li><Link href="/best-sellers" className="hover:text-ink transition-colors">הנמכרים ביותר</Link></li>
              {productTypes.map((t) => (
                <li key={t.slug}>
                  <Link href={`/shop/${t.slug}`} className="hover:text-ink transition-colors">{t.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">מידע</p>
            <ul className="space-y-2 text-sm text-ink/70">
              <li><Link href="/about" className="hover:text-ink transition-colors">אודות</Link></li>
              <li><Link href="/contact" className="hover:text-ink transition-colors">צור קשר</Link></li>
              <li><Link href="/delivery" className="hover:text-ink transition-colors">מידע על משלוחים</Link></li>
              <li><Link href="/shop/wedding" className="hover:text-ink transition-colors">פרחים לחתונה</Link></li>
              <li><Link href="/wishlist" className="hover:text-ink transition-colors">רשימת המשאלות</Link></li>
            </ul>
            <p className="text-[11px] tracked-xs uppercase text-ink/50 mt-8 mb-4">תקנונים</p>
            <ul className="space-y-2 text-sm text-ink/70">
              <li><Link href="/terms" className="hover:text-ink transition-colors">תקנון האתר</Link></li>
              <li><Link href="/privacy" className="hover:text-ink transition-colors">מדיניות פרטיות</Link></li>
              <li><Link href="/cancellations" className="hover:text-ink transition-colors">ביטולים והחזרות</Link></li>
              <li><Link href="/accessibility" className="hover:text-ink transition-colors">הצהרת נגישות</Link></li>
            </ul>
          </div>

          <div className="col-span-2">
            <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-4">
              <Link href="/blog" className="hover:text-ink transition-colors">מגזין הפרחים</Link>
            </p>
            <ul className="space-y-2 text-sm text-ink/70 md:columns-1">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="hover:text-ink transition-colors">{a.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink/40">
          <p>© 2026 פרחי ד&apos; יתברך. כל הזכויות שמורות.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/terms" className="hover:text-ink transition-colors">תקנון</Link>
            <Link href="/privacy" className="hover:text-ink transition-colors">פרטיות</Link>
            <Link href="/cancellations" className="hover:text-ink transition-colors">ביטולים והחזרות</Link>
            <Link href="/accessibility" className="hover:text-ink transition-colors">נגישות</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-4 text-center text-xs text-ink/40">
          <p>
            האתר נבנה ע&quot;י{" "}
            <a
              href="https://www.heydigital.co.il/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink transition-colors"
            >
              HEY DIGITAL
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
