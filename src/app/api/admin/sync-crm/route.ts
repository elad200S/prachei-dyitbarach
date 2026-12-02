import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { crmConfigured } from "@/lib/crmSync";
import { pushAllToCrm } from "@/lib/crmFullSync";

// One-time (or any-time) full push of existing orders and carts to the CRM.
export async function POST() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!crmConfigured()) {
    return NextResponse.json({ error: "החיבור ל-CRM עוד לא הוגדר (CRM_SYNC_URL / CRM_SITE_KEY)" }, { status: 400 });
  }

  const { ok, orders, carts } = await pushAllToCrm();
  if (!ok) return NextResponse.json({ error: "חלק מהנתונים לא נשלחו, בדקו את המפתח" }, { status: 502 });
  return NextResponse.json({ ok: true, orders, carts });
}
