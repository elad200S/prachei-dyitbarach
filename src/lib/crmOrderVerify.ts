import { getOrder, markOrderPaid, markOrderPaymentFailed, setOrderApproval } from "@/lib/db";
import { finalizeOrder } from "@/lib/finalizeOrder";
import { orderToCrm, pushToCrm } from "@/lib/crmSync";
import { getCheckoutStatus, readApproval } from "@/lib/verifone";

// Asks Verifone what happened to an order's payment and records it: the order becomes paid
// (with the credit card company's approval number) or failed. Requested from the CRM panel.
export async function verifyOrderPayment(orderId: number): Promise<{ status: number; body: Record<string, unknown> }> {
  const order = await getOrder(orderId);
  if (!order) return { status: 404, body: { error: "not found" } };
  if (order.payment_status === "none") return { status: 400, body: { error: "זו לא הזמנה בכרטיס אשראי" } };

  // Already paid: fill in the approval number if it was not saved yet.
  if (order.payment_status === "paid") {
    if (!order.approval_code && order.verifone_transaction_id) {
      const approval = await readApproval(order.verifone_transaction_id);
      if (approval.approvalCode) {
        await setOrderApproval(order.id, approval.approvalCode, approval.rrn);
        const fresh = await getOrder(order.id);
        if (fresh) await pushToCrm({ orders: [orderToCrm(fresh)] });
      }
    }
    return { status: 200, body: { ok: true, result: "paid" } };
  }

  if (!order.verifone_checkout_id) return { status: 200, body: { ok: true, result: "unknown" } };

  const status = await getCheckoutStatus(order.verifone_checkout_id);
  if (status.paid) {
    const paidOrder = await markOrderPaid(order.id, status.transactionId, status.approvalCode ?? null, status.rrn ?? null);
    if (paidOrder) await finalizeOrder(paidOrder, paidOrder.cart_session_id);
    return { status: 200, body: { ok: true, result: "paid", approval_code: status.approvalCode ?? null } };
  }
  if (status.failed) {
    await markOrderPaymentFailed(order.id);
    const fresh = await getOrder(order.id);
    if (fresh) await pushToCrm({ orders: [orderToCrm(fresh)] });
    return { status: 200, body: { ok: true, result: "failed" } };
  }
  return { status: 200, body: { ok: true, result: "unpaid" } };
}
