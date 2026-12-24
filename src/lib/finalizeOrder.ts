import { markCartSessionCompleted, type Order } from "@/lib/db";
import { orderToCrm, pushToCrm } from "@/lib/crmSync";
import { sendCustomerConfirmationEmail, sendOrderNotificationEmail } from "@/lib/email";

// Everything that should happen once an order is real: emails to the shop and
// the customer, the cart marked completed, and the order mirrored to the CRM.
// Bit/WhatsApp orders run this right away; card orders run it once Verifone
// confirms the payment.
export async function finalizeOrder(order: Order, cartSessionId?: string | null) {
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

  if (cartSessionId) {
    try {
      await markCartSessionCompleted(cartSessionId);
    } catch (cartError) {
      console.error("Failed to mark cart session completed", cartError);
    }
  }

  // Mirror to the CRM: the order itself, and its cart marked completed.
  await pushToCrm({
    orders: [orderToCrm(order)],
    ...(cartSessionId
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
}
