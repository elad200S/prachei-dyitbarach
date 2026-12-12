import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_URL, MAPS_URL, GOOGLE_REVIEW_URL } from "@/lib/contact";
import Logo from "./Logo";
import { cities } from "@/lib/cities";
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

const heading = "text-[11px] tracked-xs uppercase text-ink/50 mb-3";
const list = "space-y-1.5 text-[13px] text-ink/70";
const link = "hover:text-ink transition-colors";

const shopLinks = [
  { href: "/shop", label: "כל המוצרים" },
  { href: "/best-sellers", label: "הנמכרים ביותר" },
  { href: "/shop/seasonal", label: "פרחי העונה" },
  { href: "/shop/bouquet", label: "זרי פרחים" },
  { href: "/shop/arrangement", label: "סידורי פרחים" },
  { href: "/shop/plant", label: "עציצים" },
  { href: "/shop/giftset", label: "מארזי מתנה" },
  { href: "/shop/balloon", label: "בלונים" },
  { href: "/shop/chocolate-wine", label: "שוקולד ויין" },
  { href: "/shop/new-mom", label: "מתנה ליולדת" },
  { href: "/shop/wedding", label: "פרחים לחתונה" },
];

export default function Footer() {
  return (
    <footer className="bg-paper text-ink border-t border-black/10">
      {/* Row 1: who we are, how to reach us, where we deliver, map */}
      <div className="mx-auto max-w-7xl px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-10 gap-y-10">
        <div className="lg:col-span-3">
          <div className="mb-4">
            <Logo iconSize={40} textClassName="font-serif text-xl text-accent whitespace-nowrap" />
          </div>
          <p className="text-[13px] leading-6 text-ink/60">
            זרים בעיצוב אישי עם משלוח עד הבית בחולון והסביבה.
          </p>
          <div className="flex gap-4 mt-5">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="אינסטגרם" className="text-ink/70 hover:text-ink transition-colors">
              <InstagramIcon />
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="וואטסאפ" className="text-ink/70 hover:text-ink transition-colors">
              <MessageCircle size={18} strokeWidth={1.4} />
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <p className={heading}>צור קשר</p>
          <ul className={list}>
            <li>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={link}>
                משה שרת 4, חולון
              </a>
            </li>
            <li dir="ltr" className="text-right">{PHONE_DISPLAY}</li>
            <li dir="ltr" className="text-right">{CONTACT_EMAIL}</li>
          </ul>
          <p className={`${heading} mt-6`}>שעות פעילות</p>
          <ul className={list}>
            <li>א׳-ה׳: 09:30–15:00 ו-16:00–20:00</li>
            <li>ו׳: 08:00 עד שעה לפני כניסת השבת</li>
            <li>שבת: סגור</li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className={heading}>אזורי משלוח</p>
          <ul className={list}>
            {cities.map((c) => (
              <li key={c.slug}>
                <Link href={`/flowers/${c.slug}`} className={link}>{c.name}</Link>
              </li>
            ))}
          </ul>
          <Link href="/delivery" className="inline-block mt-3 text-[13px] text-ink/70 hover:text-ink transition-colors border-b border-ink/30">
            מידע על משלוחים
          </Link>
        </div>

        <div className="sm:col-span-2 lg:col-span-4">
          <iframe
            title="המיקום שלנו במפה"
            src="https://maps.google.com/maps?q=%D7%9E%D7%A9%D7%94%20%D7%A9%D7%A8%D7%AA%204%2C%20%D7%97%D7%95%D7%9C%D7%95%D7%9F&output=embed"
            className="w-full h-44 border border-black/10"
            loading="lazy"
          />
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-3 text-[13px] text-ink/70 hover:text-ink transition-colors border-b border-ink/30"
          >
            ⭐ השאירו לנו ביקורת בגוגל
          </a>
        </div>
      </div>

      {/* Row 2: site map */}
      <div className="border-t border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-10 gap-y-8">
          <div className="lg:col-span-5">
            <p className={heading}>החנות</p>
            <ul className={`${list} grid grid-cols-2 gap-x-6`}>
              {shopLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={link}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className={heading}>מידע</p>
            <ul className={list}>
              <li><Link href="/about" className={link}>אודות</Link></li>
              <li><Link href="/contact" className={link}>צור קשר</Link></li>
              <li><Link href="/delivery" className={link}>משלוחים</Link></li>
              <li><Link href="/wishlist" className={link}>רשימת המשאלות</Link></li>
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <p className={heading}>מגזין הפרחים</p>
            <ul className={list}>
              {articles.slice(0, 4).map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className={`${link} line-clamp-1`}>{a.title}</Link>
                </li>
              ))}
            </ul>
            <Link href="/blog" className="inline-block mt-3 text-[13px] text-ink/70 hover:text-ink transition-colors border-b border-ink/30">
              לכל המאמרים
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-3 text-xs text-ink/45">
          <p>© 2026 פרחי ד&apos; יתברך. כל הזכויות שמורות. · תשלום: ביט או תיאום בוואטסאפ</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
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
