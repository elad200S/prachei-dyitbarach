import { NextResponse } from "next/server";
import { isSignedByCrm } from "@/lib/crmAuth";
import { cartToCrm, orderToCrm, pushToCrm } from "@/lib/crmSync";
import { pushAllToCrm } from "@/lib/crmFullSync";
import { runPanelCommand } from "@/lib/crmPanel";
import { deleteProductFromCrm, listProductsForCrm, saveProductFromCrm } from "@/lib/crmProducts";
import { deleteOrder, getCartSession, getOrder, setCartSessionCompleted, setOrderFulfilled } from "@/lib/db";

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

    const panel = await runPanelCommand({ action, id, value, data });
    if (panel) return NextResponse.json(panel.body, { status: panel.status });

    return NextResponse.json({ error: "unknown action" }, { status: 400 });
  } catch (error) {
    console.error("CRM command failed", error);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
