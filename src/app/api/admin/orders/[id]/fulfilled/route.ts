import { NextResponse } from "next/server";
import { getOrder, setOrderFulfilled } from "@/lib/db";
import { isAdminRequest } from "@/lib/adminAuth";
import { orderToCrm, pushToCrm } from "@/lib/crmSync";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { fulfilled } = await request.json().catch(() => ({ fulfilled: true }));

  try {
    await setOrderFulfilled(Number(id), Boolean(fulfilled));
    const order = await getOrder(Number(id));
    if (order) await pushToCrm({ orders: [orderToCrm(order)] });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update order status", error);
    return NextResponse.json({ error: "שגיאה בעדכון ההזמנה" }, { status: 500 });
  }
}
