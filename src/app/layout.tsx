import type { Metadata } from "next";
import { Frank_Ruhl_Libre, Heebo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Header from "@/components/layout/Header";
import WelcomePopup from "@/components/WelcomePopup";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import AccessibilityWidget from "@/components/layout/AccessibilityWidget";
import CartDrawer from "@/components/cart/CartDrawer";
import CartReminderBar from "@/components/cart/CartReminderBar";
import SmoothScroll from "@/components/layout/SmoothScroll";
import PageViewTracker from "@/components/analytics/PageViewTracker";
import UtmCapture from "@/components/analytics/UtmCapture";
import { SITE_URL, MAPS_URL, GOOGLE_REVIEW_URL, CONTACT_EMAIL } from "@/lib/contact";
import { deliveryZones } from "@/lib/data";
import { getSiteSettings } from "@/lib/db";

const heading = Frank_Ruhl_Libre({
  variable: "--font-heading",
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "700"],
});

const body = Heebo({
  variable: "--font-body",
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const title = "פרחי ד' יתברך | זרים בעיצוב אישי בחולון";
const description = "זרים בעיצוב אישי עם משלוח עד הבית בחולון והסביבה. פרחים טריים, עיצוב בוטיק ושירות אישי.";

// Google title, description, keywords and the tab icon can be edited in the CRM panel.
// An empty field keeps the text above. Changes show up within five minutes.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings().catch(() => null);
  const pageTitle = settings?.seo_title || title;
  const pageDescription = settings?.seo_description || description;
  const keywords = (settings?.seo_keywords ?? "").split(/[,\n]/).map((k) => k.trim()).filter(Boolean);
  const favicon = settings?.favicon_url;

  return {
    metadataBase: new URL(SITE_URL),
    title: pageTitle,
    description: pageDescription,
    ...(keywords.length > 0 && { keywords }),
    ...(favicon && { icons: { icon: favicon, shortcut: favicon, apple: favicon } }),
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: SITE_URL,
      siteName: "פרחי ד' יתברך",
      locale: "he_IL",
      type: "website",
      images: [{ url: "/hero/rotator/mid-pink.jpg", width: 1200, height: 630 }],
    },
  };
}

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "FlowerShop",
  "@id": `${SITE_URL}/#business`,
  name: "פרחי ד' יתברך",
  url: SITE_URL,
  logo: `${SITE_URL}/logo-mark.png`,
  image: `${SITE_URL}/logo-mark.png`,
  email: CONTACT_EMAIL,
  areaServed: deliveryZones.map((z) => ({ "@type": "City", name: z.city })),
  telephone: "+972528980414",
  priceRange: "₪₪",
  address: {
    "@type": "PostalAddress",
    streetAddress: "משה שרת 4",
    addressLocality: "חולון",
    addressCountry: "IL",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "09:30",
      closes: "15:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "16:00",
      closes: "20:00",
    },
  ],
  hasMap: MAPS_URL,
  sameAs: [GOOGLE_REVIEW_URL],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${heading.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-paper text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <SmoothScroll />
        <CartProvider>
          <WishlistProvider>
            <AnnouncementBar />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <WhatsAppButton />
            <AccessibilityWidget />
            <CartDrawer />
            <CartReminderBar />
            <WelcomePopup />
          </WishlistProvider>
        </CartProvider>
        <PageViewTracker />
        <UtmCapture />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
