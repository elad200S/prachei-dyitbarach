import { listAllCartSessions, listOrders } from "@/lib/db";
import { cartToCrm, orderToCrm, pushToCrm } from "@/lib/crmSync";

const CHUNK = 200;

// Pushes every order and cart to the CRM. Safe to repeat: the CRM updates by id.
export async function pushAllToCrm(): Promise<{ ok: boolean; orders: number; carts: number }> {
  const [orders, carts] = await Promise.all([listOrders(), listAllCartSessions()]);
  let ok = true;
  for (let i = 0; i < orders.length; i += CHUNK) {
    ok = (await pushToCrm({ orders: orders.slice(i, i + CHUNK).map(orderToCrm) })) && ok;
  }
  for (let i = 0; i < carts.length; i += CHUNK) {
    ok = (await pushToCrm({ carts: carts.slice(i, i + CHUNK).map(cartToCrm) })) && ok;
  }
  return { ok, orders: orders.length, carts: carts.length };
}
