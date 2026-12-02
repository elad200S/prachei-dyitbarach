export const PHONE_DISPLAY = "052-898-0414";
export const PHONE_LOCAL = "0528980414";
export const WHATSAPP_URL = "https://wa.me/972528980414";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://elad-flowers.vercel.app";
export const CONTACT_EMAIL = "linoyyy_1@walla.com";
export const MAPS_URL = "https://share.google/67bzfN4vgwxinJUO7";
export const GOOGLE_REVIEW_URL = "https://share.google/ZOLl4NgLOP8sLc206";

export function toWhatsAppLink(localPhone: string, text?: string) {
  const digits = localPhone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? `972${digits.slice(1)}` : digits;
  const base = `https://wa.me/${intl}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

// WhatsApp question about a specific product, with a link back to it.
export function productQuestionUrl(slug: string) {
  return toWhatsAppLink(PHONE_LOCAL, `היי, יש לי שאלה לגבי המוצר הזה: ${SITE_URL}/products/${slug}`);
}
