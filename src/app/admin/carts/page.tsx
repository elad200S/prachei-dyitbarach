import Link from "next/link";
import { listCartSessions } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import AdminNav from "../AdminNav";
import StatusBadge from "../StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminCartsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status = "all" } = await searchParams;

  let carts: Awaited<ReturnType<typeof listCartSessions>> = [];
  let dbError = false;
  try {
    carts = await listCartSessions();
  } catch {
    dbError = true;
  }

  const pending = carts.filter((c) => !c.completed);
  const done = carts.filter((c) => c.completed);
  const shown = status === "pending" ? pending : status === "done" ? done : carts;

  const tabs = [
    { id: "all", label: "הכל", count: carts.length, href: "/admin/carts" },
    { id: "pending", label: "ממתין", count: pending.length, href: "/admin/carts?status=pending" },
    { id: "done", label: "הושלם", count: done.length, href: "/admin/carts?status=done" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <AdminNav active="carts" />

      <p className="text-sm text-ink/60 mb-4">
        לקוחות שהתחילו למלא פרטים בקופה, ב-30 הימים האחרונים. &quot;הושלם&quot; = הפכה להזמנה,
        &quot;ממתין&quot; = עדיין לא.
      </p>

      <div className="flex gap-2 mb-6">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            className={`text-sm rounded-full px-4 py-1.5 border ${
              status === t.id
                ? "bg-accent border-accent text-white"
                : "border-black/15 text-ink/70 hover:border-accent"
            }`}
          >
            {t.label} · {t.count}
          </Link>
        ))}
      </div>

      {dbError && (
        <p className="text-sm text-red-600 mb-6">
          לא הצלחתי להתחבר למסד הנתונים. ודאו שמשתנה הסביבה DATABASE_URL מוגדר.
        </p>
      )}

      {!dbError && shown.length === 0 && <p className="text-ink/60 text-sm">אין עגלות להצגה.</p>}

      {shown.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-black/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-black/[0.03] text-ink/60">
                <th className="text-right font-normal py-3 px-3">לקוח</th>
                <th className="text-right font-normal py-3 px-3">פריטים</th>
                <th className="text-right font-normal py-3 px-3">עודכן</th>
                <th className="text-right font-normal py-3 px-3">סכום</th>
                <th className="text-right font-normal py-3 px-3">סטטוס</th>
                <th className="py-3 px-3" />
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="border-t border-black/10 hover:bg-black/[0.02]">
                  <td className="py-3 px-3">
                    <p className="text-ink">{c.sender_name || "ללא שם"}</p>
                    <p className="text-xs text-ink/50" dir="ltr">
                      {c.sender_phone || c.sender_email}
                    </p>
                  </td>
                  <td className="py-3 px-3 text-ink/70">
                    {c.items.reduce((s, i) => s + i.quantity, 0)}
                  </td>
                  <td className="py-3 px-3 text-ink/70">{formatDateTime(c.updated_at)}</td>
                  <td className="py-3 px-3 text-ink">{c.subtotal} ₪</td>
                  <td className="py-3 px-3">
                    <StatusBadge done={c.completed} />
                  </td>
                  <td className="py-3 px-3 text-end">
                    <Link
                      href={`/admin/carts/${c.id}`}
                      className="text-accent hover:underline whitespace-nowrap"
                    >
                      צפייה בפריטים ←
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
