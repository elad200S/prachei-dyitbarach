import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCartSession } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { toWhatsAppLink } from "@/lib/contact";
import StatusBadge from "../../StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminCartDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cart = await getCartSession(id);
  if (!cart) notFound();

  const message = `היי ${cart.sender_name ?? ""}, שמנו לב שהתחלת להזמין זר אצלנו ולא הספקת לסיים 🌸 אפשר לעזור להשלים את ההזמנה?`;
  const whatsapp = cart.sender_phone ? toWhatsAppLink(cart.sender_phone, message) : null;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12">
      <Link href="/admin/carts" className="text-sm text-ink/60 hover:text-ink">
        ← חזרה לעגלות
      </Link>

      <div className="flex items-center justify-between mt-4 mb-8">
        <h1 className="font-serif text-2xl text-ink">{cart.sender_name || "עגלה ללא שם"}</h1>
        <StatusBadge done={cart.completed} />
      </div>

      <div className="space-y-6 text-sm">
        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-2">יצירת קשר</p>
          <p className="text-ink">
            {[cart.sender_phone, cart.sender_email].filter(Boolean).join(" · ")}
          </p>
          {cart.city && <p className="text-ink/70 mt-1">{cart.city}</p>}
          <p className="text-xs text-ink/40 mt-1">עודכן לאחרונה: {formatDateTime(cart.updated_at)}</p>
        </section>

        <section>
          <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-3">פריטים</p>
          <ul className="space-y-4">
            {cart.items.map((item, i) => (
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
                  {item.addOns?.length > 0 && (
                    <p className="text-ink/60">תוספות: {item.addOns.map((a) => a.label).join(", ")}</p>
                  )}
                </div>
                <span className="text-ink shrink-0">
                  {(item.basePrice + (item.addOns ?? []).reduce((s, a) => s + a.price, 0)) *
                    item.quantity}{" "}
                  ₪
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-black/10 mt-4 pt-3 flex justify-between font-medium text-ink">
            <span>סכום ביניים</span>
            <span>{cart.subtotal} ₪</span>
          </p>
        </section>

        {whatsapp && !cart.completed && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-lg bg-accent text-white text-sm px-6 py-3 hover:brightness-110 transition-all"
          >
            פנייה בוואטסאפ
          </a>
        )}
      </div>
    </div>
  );
}
