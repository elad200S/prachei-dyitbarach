"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { deliveryZones, deliveryTimeSlots, RUSH_DELIVERY_COST } from "@/lib/data";
import { COUPON_CODE, COUPON_PERCENT } from "@/lib/coupon";
import DeliveryDatePicker from "@/components/checkout/DeliveryDatePicker";
import { PHONE_DISPLAY, PHONE_LOCAL, toWhatsAppLink } from "@/lib/contact";

function CheckoutBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-24 -right-24 w-[26rem] h-[26rem] rounded-full bg-accent-soft/60 blur-3xl" />
      <div className="absolute top-1/3 -left-32 w-[22rem] h-[22rem] rounded-full bg-accent-soft/50 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-accent-soft/40 blur-3xl" />
    </div>
  );
}

// Card payments (Verifone): NEXT_PUBLIC_CARD_PAYMENTS=1 offers them to everyone,
// "link" only to someone who opened /checkout?card=1 (for testing on the live site).
const CARD_MODE = process.env.NEXT_PUBLIC_CARD_PAYMENTS;
function subscribeNever() {
  return () => {};
}

// True once this browser has opened /checkout?card=1 (remembered for the session).
function readCardLink(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("card") === "1") {
      sessionStorage.setItem("card_test", "1");
    }
    return sessionStorage.getItem("card_test") === "1";
  } catch {
    return false;
  }
}

const basePaymentOptions = [
  { id: "bit", label: "ביט" },
  { id: "whatsapp", label: "תיאום תשלום בוואטסאפ" },
];

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const cardLinkOn = useSyncExternalStore(subscribeNever, readCardLink, () => false);
  const showCard = CARD_MODE === "1" || (CARD_MODE === "link" && cardLinkOn);
  const paymentOptions = showCard
    ? [{ id: "card", label: "כרטיס אשראי" }, ...basePaymentOptions]
    : basePaymentOptions;
  const [payment, setPayment] = useState(basePaymentOptions[0].id);
  const [city, setCity] = useState(deliveryZones[0].city);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [rushDelivery, setRushDelivery] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [placed, setPlaced] = useState<{ id: number | string; total: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  // A stable anonymous id so we can recognize this visitor's cart across
  // retries, without any login. Only read/written in effects and handlers,
  // never rendered, so a ref (not state) is enough.
  const cartSessionId = useRef("");

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  useEffect(() => {
    try {
      let id = localStorage.getItem("cart_session_id");
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("cart_session_id", id);
      }
      cartSessionId.current = id;
    } catch {
      cartSessionId.current = crypto.randomUUID();
    }
  }, []);

  // Once we have a way to reach the customer (phone or email) and items in
  // the cart, save a draft of it. If they never complete checkout, this is
  // what shows up as an "abandoned cart" for the florist to follow up on.
  useEffect(() => {
    const id = cartSessionId.current;
    if (!id || items.length === 0 || (!senderPhone && !senderEmail)) return;

    const timeout = setTimeout(() => {
      fetch("/api/cart-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          senderName,
          senderPhone,
          senderEmail,
          city,
          items: items.map((item) => ({
            slug: item.slug,
            title: item.title,
            image: item.image,
            sizeLabel: item.sizeLabel,
            quantity: item.quantity,
            basePrice: item.basePrice,
            addOns: item.addOns.map((a) => ({ label: a.label, price: a.price })),
          })),
          subtotal,
        }),
      }).catch(() => {});
    }, 1200);

    return () => clearTimeout(timeout);
  }, [senderName, senderPhone, senderEmail, city, items, subtotal]);

  const selectedZone = deliveryZones.find((z) => z.city === city) ?? deliveryZones[0];
  const discount = couponApplied ? Math.round((subtotal * COUPON_PERCENT) / 100) : 0;
  const total = subtotal - discount + selectedZone.cost + (rushDelivery ? RUSH_DELIVERY_COST : 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!deliveryDate) {
      setError("בחרו תאריך משלוח");
      return;
    }

    setSubmitting(true);

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderPhone,
          senderEmail,
          cartSessionId: cartSessionId.current,
          payByCard: payment === "card",
          couponCode: couponApplied ? COUPON_CODE : null,
          recipientName: form.get("recipientName"),
          recipientPhone: form.get("recipientPhone"),
          city,
          street: form.get("street"),
          floor: form.get("floor"),
          deliveryDate,
          deliveryTime: form.get("deliveryTime"),
          rushDelivery,
          paymentMethod:
            (paymentOptions.find((p) => p.id === payment)?.label ?? payment) +
            (couponApplied ? ` | קופון ${COUPON_CODE}: -${discount} ₪` : ""),
          items: items.map((item) => ({
            slug: item.slug,
            title: item.title,
            image: item.image,
            sizeLabel: item.sizeLabel,
            quantity: item.quantity,
            basePrice: item.basePrice,
            addOns: item.addOns.map((a) => ({ label: a.label, price: a.price })),
            cardMessage: item.cardMessage || null,
          })),
          deliveryCost: selectedZone.cost,
          total,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "שגיאה בשליחת ההזמנה, נסו שוב.");
        setSubmitting(false);
        return;
      }

      const data = await res.json().catch(() => ({}));

      // Card payment: go to the payment page. The cart is only cleared once the
      // payment is confirmed (on the return page).
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }

      clearCart();
      // Rotate the id so a future cart from this browser doesn't try to update
      // a session already marked completed (and get silently ignored).
      try {
        const newId = crypto.randomUUID();
        localStorage.setItem("cart_session_id", newId);
        cartSessionId.current = newId;
      } catch {}
      setPlaced({ id: data.id ?? "", total });
    } catch {
      setError("שגיאה בשליחת ההזמנה, נסו שוב.");
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="relative">
        <CheckoutBackground />
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <Image src="/logo-icon.png" alt="" width={56} height={56} className="mx-auto object-contain" />
          <h1 className="font-serif text-3xl text-ink mt-4">ההזמנה התקבלה בהצלחה!</h1>
          <p className="text-ink/70 mt-4">
            שלחנו אישור למייל שלכם, ונשלח גם תמונה של הזר לפני המשלוח.
          </p>
          <p className="text-ink mt-6">נשאר רק להסדיר את התשלום: {placed.total} ₪</p>
          {payment === "bit" && (
            <p className="text-ink/70 mt-2">
              להעברה בביט: <span dir="ltr" className="font-medium text-ink">{PHONE_DISPLAY}</span>
            </p>
          )}
          <a
            href={toWhatsAppLink(
              PHONE_LOCAL,
              `היי, ביצעתי הזמנה באתר${placed.id ? ` (מספר ${placed.id})` : ""} על שם ${senderName}, בסך ${placed.total} ₪. ${
                payment === "bit" ? "אשלם בביט." : "אשמח לתאם תשלום."
              }`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-fit mx-auto mt-5 rounded-lg bg-[#1f8f4e] text-white px-8 py-3 font-medium hover:brightness-110 transition-all"
          >
            לתיאום תשלום בוואטסאפ
          </a>
          <Link
            href="/"
            className="inline-block mt-8 rounded-lg bg-accent text-white px-8 py-3 hover:brightness-110 transition-all"
          >
            חזרה לדף הבית
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="relative">
        <CheckoutBackground />
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <Image src="/logo-icon.png" alt="" width={56} height={56} className="mx-auto object-contain opacity-60" />
          <h1 className="font-serif text-2xl text-ink mt-4">הסל שלך ריק</h1>
          <Link
            href="/"
            className="inline-block mt-6 rounded-lg bg-accent text-white px-8 py-3 hover:brightness-110 transition-all"
          >
            לבחירת זר
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <CheckoutBackground />
      <nav aria-label="שלבי הזמנה" className="mx-auto max-w-5xl px-4 sm:px-6 pt-8">
        <ol className="flex items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm">
          {[
            { label: "סל", href: "#", done: true },
            { label: "פרטים", href: "#details", done: false },
            { label: "משלוח", href: "#delivery", done: false },
            { label: "תשלום", href: "#payment", done: false },
          ].map((step, idx) => (
            <li key={step.label} className="flex items-center gap-2 sm:gap-4">
              <a
                href={step.href}
                className={`flex items-center gap-1.5 ${step.done ? "text-accent" : "text-ink/60 hover:text-accent"}`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                    step.done ? "bg-accent text-white" : "border border-ink/30"
                  }`}
                >
                  {step.done ? "✓" : idx + 1}
                </span>
                {step.label}
              </a>
              {idx < 3 && <span className="w-6 sm:w-10 h-px bg-ink/20" />}
            </li>
          ))}
        </ol>
      </nav>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-10">
      <form onSubmit={handleSubmit} className="space-y-10">
        <section id="details" className="scroll-mt-28">
          <h2 className="font-serif text-xl text-ink mb-4">פרטי השולח/ת</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="שם מלא"
              className="input"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
            <input
              required
              type="tel"
              placeholder="טלפון"
              className="input"
              dir="ltr"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
            />
            <input
              required
              type="email"
              placeholder="אימייל (לקבלת אישור הזמנה)"
              className="input sm:col-span-2"
              dir="ltr"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
            />
          </div>
        </section>

        <section>
          <h2 className="font-serif text-xl text-ink mb-4">פרטי המקבל/ת</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input name="recipientName" required placeholder="שם מלא" className="input" />
            <input name="recipientPhone" required type="tel" placeholder="טלפון" className="input" dir="ltr" />
          </div>
        </section>

        <section id="delivery" className="scroll-mt-28">
          <h2 className="font-serif text-xl text-ink mb-4">כתובת למשלוח</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select required value={city} onChange={(e) => setCity(e.target.value)} className="input sm:col-span-1">
              {deliveryZones.map((z) => (
                <option key={z.city} value={z.city}>
                  {z.city} ({z.costLabel})
                </option>
              ))}
            </select>
            <input name="street" required placeholder="רחוב ומספר בית" className="input sm:col-span-1" />
            <input name="floor" placeholder="קומה / דירה (לא חובה)" className="input sm:col-span-2" />
          </div>
        </section>

        <section>
          <h2 className="font-serif text-xl text-ink mb-4">תאריך ושעת משלוח</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DeliveryDatePicker value={deliveryDate} onChange={setDeliveryDate} min={today} />
            <select name="deliveryTime" required defaultValue="" className="input">
              <option value="" disabled>
                בחרו שעת משלוח
              </option>
              {deliveryTimeSlots.map((slot) => (
                <option key={slot.id} value={slot.label}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>

          <label className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-black/15 px-4 py-3 cursor-pointer">
            <span className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={rushDelivery}
                onChange={(e) => setRushDelivery(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-ink">משלוח מהיר (תוך שעתיים, בכפוף לזמינות)</span>
            </span>
            <span className="text-sm text-ink/50">+{RUSH_DELIVERY_COST} ₪</span>
          </label>
        </section>

        <section id="payment" className="scroll-mt-28">
          <h2 className="font-serif text-xl text-ink mb-4">אמצעי תשלום</h2>
          <div className="grid grid-cols-2 gap-3">
            {paymentOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPayment(opt.id)}
                className={`rounded-lg border px-3 py-3 text-sm transition-colors ${
                  payment === opt.id
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-black/10 text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-accent text-white py-4 text-lg font-medium hover:brightness-110 transition-all disabled:opacity-50"
        >
          {submitting
            ? payment === "card"
              ? "מעביר לדף התשלום..."
              : "שולח הזמנה..."
            : payment === "card"
              ? `מעבר לתשלום · ${total} ₪`
              : `שליחת הזמנה · ${total} ₪`}
        </button>
      </form>

      {/* Order summary */}
      <aside className="relative bg-white/70 backdrop-blur-sm rounded-xl border border-black/10 p-6 h-fit overflow-hidden md:sticky md:top-28">
        <Image
          src="/logo-icon.png"
          alt=""
          width={90}
          height={90}
          className="absolute -top-3 -left-3 object-contain opacity-[0.08] pointer-events-none"
        />
        <h2 className="font-serif text-lg text-ink mb-4 flex items-center gap-2">
          <Image src="/logo-icon.png" alt="" width={20} height={20} className="object-contain" />
          סיכום הזמנה
        </h2>
        <ul className="space-y-4">
          {items.map((item) => {
            const addOnsTotal = item.addOns.reduce((s, a) => s + a.price, 0);
            const lineTotal = (item.basePrice + addOnsTotal) * item.quantity;
            return (
              <li key={item.id} className="flex gap-3">
                <div className="relative w-14 h-16 shrink-0 rounded-md overflow-hidden bg-neutral-100">
                  <Image src={item.image} alt={item.title} fill className="object-cover" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="text-ink font-medium">{item.title}</p>
                  <p className="text-ink/60">גודל: {item.sizeLabel} · כמות: {item.quantity}</p>
                </div>
                <span className="text-sm text-ink shrink-0">{lineTotal} ₪</span>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-black/10 mt-5 pt-4 space-y-2 text-sm text-ink/70">
          <div className="flex justify-between">
            <span>משלוח ({city})</span>
            <span>{selectedZone.cost > 0 ? `${selectedZone.cost} ₪` : "חינם"}</span>
          </div>
          <div className="flex gap-2 py-1">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="קוד קופון"
              dir="ltr"
              className="input flex-1"
            />
            <button
              type="button"
              onClick={() => {
                if (couponInput.trim().toUpperCase() === COUPON_CODE) {
                  setCouponApplied(true);
                  setCouponError("");
                } else {
                  setCouponApplied(false);
                  setCouponError("קוד לא תקין");
                }
              }}
              className="px-4 border border-ink/30 text-ink hover:bg-black/5"
            >
              הפעל
            </button>
          </div>
          {couponError && <p className="text-xs text-red-600">{couponError}</p>}
          {couponApplied && (
            <div className="flex justify-between text-accent">
              <span>הנחת הרשמה ({COUPON_PERCENT}%)</span>
              <span>-{discount} ₪</span>
            </div>
          )}
          {rushDelivery && (
            <div className="flex justify-between">
              <span>משלוח מהיר</span>
              <span>{RUSH_DELIVERY_COST} ₪</span>
            </div>
          )}
        </div>
        <div className="border-t border-black/10 mt-3 pt-4 flex justify-between font-medium text-ink">
          <span>סה&quot;כ לתשלום</span>
          <span>{total} ₪</span>
        </div>
      </aside>
      </div>
    </div>
  );
}
