import Image from "next/image";
import Link from "next/link";
import ClearCartOnSuccess from "@/components/checkout/ClearCartOnSuccess";
import { getOrder, markOrderPaid, markOrderPaymentFailed } from "@/lib/db";
import { finalizeOrder } from "@/lib/finalizeOrder";
import { getCheckoutStatus, verifyTransaction } from "@/lib/verifone";
import { PHONE_LOCAL, toWhatsAppLink } from "@/lib/contact";

export const metadata = {
  title: "תשלום | פרחי ד' יתברך",
  robots: { index: false, follow: false },
};

type Outcome = "paid" | "failed" | "pending";

// Verifone sends the customer back here after the payment page. The query
// string is never trusted: we ask Verifone directly about the checkout id we
// stored when the order was created.
async function resolveOutcome(orderId: number, transactionId?: string): Promise<{ outcome: Outcome; total?: number }> {
  const order = await getOrder(orderId);
  if (!order) return { outcome: "failed" };
  if (order.payment_status === "paid") return { outcome: "paid", total: order.total };
  if (!order.verifone_checkout_id) return { outcome: "pending" };

  try {
    // Verifone's checkout read currently fails for 3DS payments, so when the
    // return URL carries a transaction id we verify that transaction instead.
    const status = transactionId
      ? await verifyTransaction(transactionId, order.id, order.total)
      : await getCheckoutStatus(order.verifone_checkout_id);
    if (status.paid) {
      const paidOrder = await markOrderPaid(order.id, status.transactionId, status.approvalCode ?? null, status.rrn ?? null);
      // Only the request that flipped the status sends emails / updates the CRM.
      if (paidOrder) await finalizeOrder(paidOrder, paidOrder.cart_session_id);
      return { outcome: "paid", total: order.total };
    }
    if (status.failed) {
      await markOrderPaymentFailed(order.id);
      return { outcome: "failed" };
    }
  } catch (error) {
    console.error("Failed to verify payment", error);
  }
  // A declined order stays "failed" until a retry is actually paid.
  return { outcome: order.payment_status === "failed" ? "failed" : "pending" };
}

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const orderId = Number(Array.isArray(params.order) ? params.order[0] : params.order);
  const rawTx = Array.isArray(params.transaction_id) ? params.transaction_id[0] : params.transaction_id;
  const { outcome, total } = Number.isInteger(orderId)
    ? await resolveOutcome(orderId, rawTx || undefined)
    : { outcome: "failed" as Outcome, total: undefined };

  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <Image src="/logo-icon.png" alt="" width={56} height={56} className="mx-auto object-contain" />
      {outcome === "paid" && (
        <>
          <ClearCartOnSuccess />
          <h1 className="font-serif text-3xl text-ink mt-4">התשלום התקבל, תודה!</h1>
          <p className="text-ink/70 mt-4">
            ההזמנה שלכם התקבלה{total ? ` (${total} ₪)` : ""}. שלחנו אישור למייל, ונשלח גם תמונה של
            הזר לפני המשלוח.
          </p>
        </>
      )}
      {outcome === "failed" && (
        <>
          <h1 className="font-serif text-3xl text-ink mt-4">התשלום לא הושלם</h1>
          <p className="text-ink/70 mt-4">
            לא חויבתם. אפשר לחזור לסל ולנסות שוב, או ליצור קשר ונשמח לעזור.
          </p>
          <Link
            href="/checkout"
            className="inline-block mt-6 rounded-lg bg-accent text-white px-8 py-3 hover:brightness-110 transition-all"
          >
            חזרה לתשלום
          </Link>
        </>
      )}
      {outcome === "pending" && (
        <>
          <h1 className="font-serif text-3xl text-ink mt-4">בודקים את התשלום</h1>
          <p className="text-ink/70 mt-4">
            עדיין לא קיבלנו אישור מחברת האשראי. רעננו את העמוד בעוד רגע. אם חויבתם, ההזמנה
            נשמרה ואנחנו נחזור אליכם.
          </p>
          <a
            href={toWhatsAppLink(PHONE_LOCAL, `היי, ביצעתי תשלום באתר (הזמנה ${orderId}) ואני רוצה לוודא שהוא התקבל.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-fit mx-auto mt-5 rounded-lg bg-[#1f8f4e] text-white px-8 py-3 font-medium hover:brightness-110 transition-all"
          >
            לבירור בוואטסאפ
          </a>
        </>
      )}
      <Link
        href="/"
        className="inline-block mt-8 rounded-lg border border-ink/20 text-ink px-8 py-3 hover:bg-black/5 transition-colors"
      >
        חזרה לדף הבית
      </Link>
    </div>
  );
}
