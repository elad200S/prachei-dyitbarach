import { NextResponse } from "next/server";
import { setLeadHandled } from "@/lib/db";
import { isAdminRequest } from "@/lib/adminAuth";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "לא מורשה" }, { status: 401 });
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "מזהה לא תקין" }, { status: 400 });
  }
  const { handled } = await request.json().catch(() => ({ handled: true }));

  try {
    await setLeadHandled(id, Boolean(handled));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update lead", error);
    return NextResponse.json({ error: "שגיאה בעדכון" }, { status: 500 });
  }
}
