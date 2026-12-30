import { NextResponse } from "next/server";
import { isSignedByCrm } from "@/lib/crmAuth";
import { cartToCrm, orderToCrm, pushToCrm } from "@/lib/crmSync";
import { createOrderFromCart, createOrderPaymentLink } from "@/lib/crmCartOrder";
import { verifyOrderPayment } from "@/lib/crmOrderVerify";
import { pushAllToCrm } from "@/lib/crmFullSync";
import { runPanelCommand } from "@/lib/crmPanel";
import { deleteProductFromCrm, listProductsForCrm, saveProductFromCrm } from "@/lib/crmProducts";
import {
  deleteOrder,
  deleteOrders,
  deleteProducts,
  getCartSession,
  getOrder,
  getOrdersByIds,
  setCartSessionCompleted,
  setOrderFulfilled,
  setOrdersFulfilled,
} from "@/lib/db";

export const maxDuration = 60;

// Changes requested from the CRM. Every request must be signed with this site's CRM key.
export async function POST(request: Request) {
  const raw = await request.text();
  if (!isSignedByCrm(raw, request.headers.get("x-crm-timestamp"), request.headers.get("x-crm-signature"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const { action, id, value, data } = JSON.parse(raw);

    if (action === "resync") {
      const result = await pushAllToCrm();
      return NextResponse.json({ ok: result.ok }, { status: result.ok ? 200 : 502 });
    }

    if (action === "list_products") {
      return NextResponse.json({ ok: true, ...(await listProductsForCrm()) });
    }

    if (action === "save_product" || action === "delete_product") {
      const result = action === "save_product" ? await saveProductFromCrm(data) : await deleteProductFromCrm(String(id ?? ""));
      return NextResponse.json({ ok: result.status === 200, error: result.error }, { status: result.status });
    }

    if (action === "set_order_fulfilled") {
      const orderId = Number(id);
      if (!Number.isInteger(orderId) || !(await getOrder(orderId))) {
        return NextResponse.json({ error: "not found" }, { status: 404 });
      }
      await setOrderFulfilled(orderId, Boolean(value));
      const order = await getOrder(orderId);
      const synced = order ? await pushToCrm({ orders: [orderToCrm(order)] }) : false;
      return NextResponse.json({ ok: true, synced });
    }

    if (action === "delete_order") {
      const orderId = Number(id);
      if (!Number.isInteger(orderId) || !(await getOrder(orderId))) {
        return NextResponse.json({ error: "not found" }, { status: 404 });
      }
      await deleteOrder(orderId);
      const synced = await pushToCrm({ deleted_orders: [String(orderId)] });
      return NextResponse.json({ ok: true, synced });
    }

    // Bulk actions: up to 1000 ids per request.
    if (action === "set_orders_fulfilled" || action === "delete_orders") {
      const ids = (Array.isArray(data?.ids) ? data.ids : []).map(Number).filter(Number.isInteger).slice(0, 1000);
      if (ids.length === 0) return NextResponse.json({ error: "no ids" }, { status: 400 });
      if (action === "delete_orders") {
        await deleteOrders(ids);
        const synced = await pushToCrm({ deleted_orders: ids.map(String) });
        return NextResponse.json({ ok: true, synced });
      }
      await setOrdersFulfilled(ids, Boolean(value));
      const orders = await getOrdersByIds(ids);
      const synced = await pushToCrm({ orders: orders.map(orderToCrm) });
      return NextResponse.json({ ok: true, synced });
    }

    if (action === "delete_products") {
      const slugs = (Array.isArray(data?.ids) ? data.ids : []).map(String).filter(Boolean).slice(0, 1000);
      if (slugs.length === 0) return NextResponse.json({ error: "no ids" }, { status: 400 });
      await deleteProducts(slugs);
      return NextResponse.json({ ok: true });
    }

    if (action === "set_cart_completed") {
      const cartId = String(id ?? "");
      if (!cartId || !(await getCartSession(cartId))) {
        return NextResponse.json({ error: "not found" }, { status: 404 });
      }
      await setCartSessionCompleted(cartId, Boolean(value));
      const cart = await getCartSession(cartId);
      const synced = cart ? await pushToCrm({ carts: [cartToCrm(cart)] }) : false;
      return NextResponse.json({ ok: true, synced });
    }

    if (action === "cart_create_order") {
      const result = await createOrderFromCart(String(id ?? ""), data);
      return NextResponse.json(result.body, { status: result.status });
    }

    if (action === "order_verify_payment") {
      const orderId = Number(id);
      if (!Number.isInteger(orderId)) return NextResponse.json({ error: "bad id" }, { status: 400 });
      const result = await verifyOrderPayment(orderId);
      return NextResponse.json(result.body, { status: result.status });
    }

    if (action === "order_payment_link") {
      const orderId = Number(id);
      if (!Number.isInteger(orderId)) return NextResponse.json({ error: "bad id" }, { status: 400 });
      const result = await createOrderPaymentLink(orderId);
      return NextResponse.json(result.body, { status: result.status });
    }

    const panel = await runPanelCommand({ action, id, value, data });
    if (panel) return NextResponse.json(panel.body, { status: panel.status });

    return NextResponse.json({ error: "unknown action" }, { status: 400 });
  } catch (error) {
    console.error("CRM command failed", error);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
