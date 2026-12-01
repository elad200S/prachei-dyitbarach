import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { listAllCartSessions, listOrders } from "@/lib/db";
import { cartToCrm, crmConfigured, orderToCrm, pushToCrm } from "@/lib/crmSync";

// One-time (or any-time) full push of existing orders and carts to the CRM.
export async function POST() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!crmConfigured()) {
    return NextResponse.json({ error: "החיבור ל-CRM עוד לא הוגדר (CRM_SYNC_URL / CRM_SITE_KEY)" }, { status: 400 });
  }

  const [orders, carts] = await Promise.all([listOrders(), listAllCartSessions()]);
  const chunk = 200;
  let ok = true;
  for (let i = 0; i < orders.length; i += chunk) {
    ok = (await pushToCrm({ orders: orders.slice(i, i + chunk).map(orderToCrm) })) && ok;
  }
  for (let i = 0; i < carts.length; i += chunk) {
    ok = (await pushToCrm({ carts: carts.slice(i, i + chunk).map(cartToCrm) })) && ok;
  }

  if (!ok) return NextResponse.json({ error: "חלק מהנתונים לא נשלחו, בדקו את המפתח" }, { status: 502 });
  return NextResponse.json({ ok: true, orders: orders.length, carts: carts.length });
}
