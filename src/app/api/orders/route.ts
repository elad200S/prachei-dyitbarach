import { NextResponse } from "next/server";
import { createOrder, markCartSessionCompleted, type OrderItem } from "@/lib/db";
import { orderToCrm, pushToCrm } from "@/lib/crmSync";
import { sendCustomerConfirmationEmail, sendOrderNotificationEmail } from "@/lib/email";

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

    try {
      await sendOrderNotificationEmail(order);
    } catch (emailError) {
      console.error("Failed to send order notification email", emailError);
    }

    try {
      await sendCustomerConfirmationEmail(order);
    } catch (emailError) {
      console.error("Failed to send customer confirmation email", emailError);
    }

    if (typeof cartSessionId === "string" && cartSessionId) {
      try {
        await markCartSessionCompleted(cartSessionId);
      } catch (cartError) {
        console.error("Failed to mark cart session completed", cartError);
      }
    }

    // Mirror to the CRM: the order itself, and its cart marked completed.
    await pushToCrm({
      orders: [orderToCrm(order)],
      ...(typeof cartSessionId === "string" && cartSessionId
        ? {
            carts: [
              {
                external_id: cartSessionId,
                customer_name: order.sender_name,
                customer_phone: order.sender_phone,
                customer_email: order.sender_email,
                city: order.city,
                subtotal: order.total - order.delivery_cost,
                completed: true,
                items: order.items,
                updated_at: new Date().toISOString(),
              },
            ],
          }
        : {}),
    });

    return NextResponse.json({ id: order.id });
  } catch (error) {
    console.error("Failed to create order", error);
    return NextResponse.json({ error: "שגיאה בשמירת ההזמנה" }, { status: 500 });
  }
}
