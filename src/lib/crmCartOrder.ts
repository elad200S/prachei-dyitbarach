import { createOrder, getCartSession, getOrder, reopenOrderPayment, setOrderCheckoutId } from "@/lib/db";
import { orderToCrm, pushToCrm } from "@/lib/crmSync";
import { priceOrder } from "@/lib/pricing";
import { cardPaymentsEnabled, createCheckout } from "@/lib/verifone";

// Turns an abandoned cart into an order that waits for a card payment and returns
// the secure Verifone payment page for it. Requested from the CRM panel.
export async function createOrderFromCart(
  cartId: string,
  data: Record<string, unknown> | undefined
): Promise<{ status: number; body: Record<string, unknown> }> {
  const text = (key: string) => (typeof data?.[key] === "string" ? (data[key] as string).trim() : "");

  const cart = await getCartSession(cartId);
  if (!cart) return { status: 404, body: { error: "not found" } };
  if (cart.completed) return { status: 400, body: { error: "העגלה כבר הושלמה" } };
  if (!cardPaymentsEnabled()) return { status: 400, body: { error: "תשלום באשראי אינו זמין כרגע" } };

  const senderName = text("sender_name") || cart.sender_name || "";
  const senderPhone = text("sender_phone") || cart.sender_phone || "";
  const senderEmail = text("sender_email") || cart.sender_email || "";
  const city = text("city") || cart.city || "";
  const recipientName = text("recipient_name");
  const recipientPhone = text("recipient_phone");
  const street = text("street");
  const deliveryDate = text("delivery_date");

  if (!senderName || !senderPhone || !senderEmail || !city || !recipientName || !recipientPhone || !street || !deliveryDate) {
    return { status: 400, body: { error: "חסרים פרטים בהזמנה" } };
  }

  const rushDelivery = data?.rush_delivery === true;
  const priced = await priceOrder({ items: cart.items, city, rushDelivery, couponCode: null });
  if ("error" in priced) return { status: 400, body: { error: priced.error } };

  const order = await createOrder({
    senderName,
    senderPhone,
    senderEmail,
    recipientName,
    recipientPhone,
    city,
    street,
    floor: text("floor"),
    deliveryDate,
    deliveryTime: text("delivery_time"),
    rushDelivery,
    cardMessage: text("card_message"),
    paymentMethod: "כרטיס אשראי · ממתין לתשלום",
    items: priced.items,
    deliveryCost: priced.deliveryCost,
    total: priced.total,
    paymentStatus: "awaiting",
    cartSessionId: cart.id,
  });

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
  const synced = await pushToCrm({ orders: [orderToCrm(order)] });

  return {
    status: 200,
    body: { ok: true, order_id: order.id, total: priced.total, payment_url: checkout.url, synced },
  };
}

// Gives an unpaid or declined card order a fresh secure payment page. Requested from the CRM panel.
export async function createOrderPaymentLink(
  orderId: number
): Promise<{ status: number; body: Record<string, unknown> }> {
  const order = await getOrder(orderId);
  if (!order) return { status: 404, body: { error: "not found" } };
  if (order.payment_status === "none") return { status: 400, body: { error: "זו לא הזמנה בכרטיס אשראי" } };
  if (order.payment_status === "paid") return { status: 400, body: { error: "ההזמנה כבר שולמה" } };
  if (!cardPaymentsEnabled()) return { status: 400, body: { error: "תשלום באשראי אינו זמין כרגע" } };

  const siteUrl = (
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "")
  ).replace(/\/+$/, "");
  const checkout = await createCheckout({
    orderId: order.id,
    totalShekels: order.total,
    customer: { fullName: order.sender_name, email: order.sender_email, street: order.street, city: order.city },
    returnUrl: siteUrl ? `${siteUrl}/checkout/payment-return?order=${order.id}` : undefined,
  });
  await setOrderCheckoutId(order.id, checkout.id);
  await reopenOrderPayment(order.id);
  const fresh = (await getOrder(order.id)) ?? order;
  const synced = await pushToCrm({ orders: [orderToCrm(fresh)] });

  return { status: 200, body: { ok: true, order_id: order.id, total: order.total, payment_url: checkout.url, synced } };
}
