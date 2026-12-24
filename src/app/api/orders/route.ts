import { NextResponse } from "next/server";
import { createOrder, setOrderCheckoutId, type OrderItem } from "@/lib/db";
import { finalizeOrder } from "@/lib/finalizeOrder";
import { priceOrder } from "@/lib/pricing";
import { cardPaymentsEnabled, createCheckout } from "@/lib/verifone";

export async function POST(request: Request) {
  const body = await request.json();

  const {
    senderName,
    senderPhone,
    senderEmail,
    recipientName,
    recipientPhone,
    city,
    street,
    floor,
    deliveryDate,
    deliveryTime,
    rushDelivery,
    cardMessage,
    paymentMethod,
    items,
    deliveryCost,
    total,
    cartSessionId,
    payByCard,
    couponCode,
  } = body ?? {};

  if (
    !senderName ||
    !senderPhone ||
    !senderEmail ||
    !recipientName ||
    !recipientPhone ||
    !city ||
    !street ||
    !deliveryDate ||
    !paymentMethod ||
    !Array.isArray(items) ||
    items.length === 0 ||
    typeof total !== "number"
  ) {
    return NextResponse.json({ error: "חסרים פרטים בהזמנה" }, { status: 400 });
  }

  const cartId = typeof cartSessionId === "string" && cartSessionId ? cartSessionId : undefined;

  // Card payment: the price is recomputed here, the order is saved as
  // "awaiting payment", and the customer is sent to Verifone's payment page.
  // Emails / CRM happen later, once the payment is confirmed.
  if (payByCard === true) {
    if (!cardPaymentsEnabled()) {
      return NextResponse.json({ error: "תשלום באשראי אינו זמין כרגע" }, { status: 400 });
    }

    const priced = await priceOrder({
      items: items as OrderItem[],
      city,
      rushDelivery: Boolean(rushDelivery),
      couponCode: typeof couponCode === "string" ? couponCode : null,
    });
    if ("error" in priced) {
      return NextResponse.json({ error: priced.error }, { status: 400 });
    }

    try {
      const order = await createOrder({
        senderName,
        senderPhone,
        senderEmail,
        recipientName,
        recipientPhone,
        city,
        street,
        floor: floor ?? "",
        deliveryDate,
        deliveryTime: deliveryTime ?? "",
        rushDelivery: Boolean(rushDelivery),
        cardMessage: cardMessage ?? "",
        paymentMethod: "כרטיס אשראי · ממתין לתשלום",
        items: priced.items,
        deliveryCost: priced.deliveryCost,
        total: priced.total,
        paymentStatus: "awaiting",
        cartSessionId: cartId,
      });

      // Verifone sends the customer back here. On Vercel previews the site URL is
      // only known at runtime, so fall back to the deployment's own address.
      const siteUrl = (
        process.env.SITE_URL ??
        process.env.NEXT_PUBLIC_SITE_URL ??
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "")
      ).replace(/\/+$/, "");
      const checkout = await createCheckout({
        orderId: order.id,
        totalShekels: priced.total,
        customer: { fullName: senderName, email: senderEmail, street, city },
        returnUrl: siteUrl ? `${siteUrl}/checkout/payment-return?order=${order.id}` : undefined,
      });
      await setOrderCheckoutId(order.id, checkout.id);

      return NextResponse.json({ id: order.id, redirectUrl: checkout.url });
    } catch (error) {
      console.error("Failed to start card payment", error);
      return NextResponse.json({ error: "שגיאה בפתיחת דף התשלום, נסו שוב." }, { status: 500 });
    }
  }

  try {
    const order = await createOrder({
      senderName,
      senderPhone,
      senderEmail,
      recipientName,
      recipientPhone,
      city,
      street,
      floor: floor ?? "",
      deliveryDate,
      deliveryTime: deliveryTime ?? "",
      rushDelivery: Boolean(rushDelivery),
      cardMessage: cardMessage ?? "",
      paymentMethod,
      items: items as OrderItem[],
      deliveryCost: Number(deliveryCost) || 0,
      total,
    });

    await finalizeOrder(order, cartId);

    return NextResponse.json({ id: order.id });
  } catch (error) {
    console.error("Failed to create order", error);
    return NextResponse.json({ error: "שגיאה בשמירת ההזמנה" }, { status: 500 });
  }
}
