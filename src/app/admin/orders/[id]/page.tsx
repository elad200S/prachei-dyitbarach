import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/db";
import { toWhatsAppLink } from "@/lib/contact";
import { formatDate } from "@/lib/format";
import FulfilledToggle from "./FulfilledToggle";
import OrderStatusBadge from "../../OrderStatusBadge";
import { isCardOrder } from "@/lib/orderStatus";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(Number(id));
  if (!order) notFound();

  const confirmationMessage = `היי ${order.recipient_name}! זר/מתנה מ${order.sender_name} בדרך אליך ב-${formatDate(order.delivery_date)}. פרחי ד' יתברך 🌸`;
  const recipientWhatsApp = toWhatsAppLink(order.recipient_phone, confirmationMessage);
  const senderWhatsApp = toWhatsAppLink(order.sender_phone);

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12">
      <Link href="/admin" className="text-sm text-ink/60 hover:text-ink">
        ← חזרה להזמנות
      </Link>

      <div className="flex items-center justify-between mt-4 mb-8">
        <h1 className="font-serif text-2xl text-ink flex items-center gap-3">
          הזמנה #{order.id}
          <OrderStatusBadge order={order} />
        </h1>
        {!isCardOrder(order) && <FulfilledToggle orderId={order.id} initialFulfilled={order.fulfilled} />}
      </div>

      <div className="space-y-6 text-sm">
        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">שולח/ת</p>
          <p className="text-ink">{order.sender_name} · {order.sender_phone} · {order.sender_email}</p>
        </section>

        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">מקבל/ת</p>
          <p className="text-ink">{order.recipient_name} · {order.recipient_phone}</p>
        </section>

        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">כתובת משלוח</p>
          <p className="text-ink">
            {order.city}, {order.street}
            {order.floor ? `, ${order.floor}` : ""}
          </p>
        </section>

        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">תאריך משלוח</p>
          <p className="text-ink">
            {formatDate(order.delivery_date)}
            {order.delivery_time ? ` · ${order.delivery_time}` : ""}
            {order.rush_delivery ? " · משלוח מהיר" : ""}
          </p>
        </section>

        {order.card_message && (
          <section>
            <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">ברכה לכרטיס</p>
            <p className="text-ink">{order.card_message}</p>
          </section>
        )}

        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">פריטים</p>
          <ul className="space-y-4">
            {order.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                {item.image && (
                  <div className="relative w-14 h-16 shrink-0 rounded-md overflow-hidden bg-neutral-100">
                    <Image src={item.image} alt={item.title} fill sizes="56px" className="object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-ink font-medium">{item.title}</p>
                  <p className="text-ink/60">
                    {item.sizeLabel} · כמות {item.quantity}
                  </p>
                  {item.addOns.length > 0 && (
                    <p className="text-ink/60">תוספות: {item.addOns.map((a) => a.label).join(", ")}</p>
                  )}
                  {item.cardMessage && (
                    <p className="text-ink/70 mt-1">✍️ ברכה: {item.cardMessage}</p>
                  )}
                </div>
                <span className="text-ink shrink-0">
                  {(item.basePrice + item.addOns.reduce((s, a) => s + a.price, 0)) * item.quantity} ₪
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">תשלום</p>
          <p className="text-ink">
            {order.payment_method} · משלוח {order.delivery_cost} ₪ · סה&quot;כ {order.total} ₪
          </p>
        </section>

        <div className="flex flex-wrap gap-3 pt-4">
          <a
            href={recipientWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-ink text-paper text-xs tracked-xs uppercase px-6 py-3 hover:bg-ink/85 transition-colors"
          >
            שלח אישור למקבל/ת בוואטסאפ
          </a>
          <a
            href={senderWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border border-ink text-ink text-xs tracked-xs uppercase px-6 py-3 hover:bg-ink hover:text-paper transition-colors"
          >
            פתח וואטסאפ עם השולח/ת
          </a>
        </div>
      </div>
    </div>
  );
}
