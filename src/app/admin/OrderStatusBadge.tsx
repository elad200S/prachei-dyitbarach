import { orderStatus, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/orderStatus";
import type { Order } from "@/lib/db";

const COLORS: Record<OrderStatus, string> = {
  paid: "bg-green-100 text-green-800",
  inprogress: "bg-sky-100 text-sky-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
};

export default function OrderStatusBadge({ order }: { order: Pick<Order, "payment_status" | "fulfilled"> }) {
  const status = orderStatus(order);
  return <span className={`text-xs px-2.5 py-1 rounded-full ${COLORS[status]}`}>{ORDER_STATUS_LABEL[status]}</span>;
}
