import type { Order } from "./db";

// One status per order, the same in every panel:
//  paid       - card payment approved, or (Bit / WhatsApp) the owner marked it paid
//  inprogress - Bit / WhatsApp order waiting for the owner to confirm payment
//  pending    - card payment not completed
//  failed     - card payment declined by the acquirer
export type OrderStatus = "paid" | "inprogress" | "pending" | "failed";

export const isCardOrder = (o: Pick<Order, "payment_status">) => o.payment_status !== "none";

export function orderStatus(o: Pick<Order, "payment_status" | "fulfilled">): OrderStatus {
  if (isCardOrder(o)) return o.payment_status === "paid" ? "paid" : o.payment_status === "failed" ? "failed" : "pending";
  return o.fulfilled ? "paid" : "inprogress";
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  paid: "שולם",
  inprogress: "בטיפול",
  pending: "ממתין",
  failed: "תשלום נכשל",
};
