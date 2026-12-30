import Link from "next/link";
import { listOrders } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import AdminNav from "./AdminNav";
import OrderStatusBadge from "./OrderStatusBadge";
import { orderStatus } from "@/lib/orderStatus";
import SyncCrmButton from "./SyncCrmButton";

export const dynamic = "force-dynamic";

// YYYY-MM-DD in Israel time, so "today" matches the florist's day.
const dayKey = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });

const money = (n: number) => `${Math.round(n).toLocaleString("he-IL")} ₪`;

type SearchParams = { status?: string; q?: string; from?: string; to?: string };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { status = "all", q = "", from = "", to = "" } = await searchParams;

  let orders: Awaited<ReturnType<typeof listOrders>> = [];
  let dbError = false;
  try {
    orders = await listOrders();
  } catch {
    dbError = true;
  }

  // Summary numbers (always over all orders, not the filtered view).
  const today = dayKey(new Date());
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const todayCount = orders.filter((o) => dayKey(o.created_at) === today).length;
  const weekCount = orders.filter((o) => new Date(o.created_at).getTime() >= weekAgo).length;
  const counted = orders.filter((o) => !["pending", "failed"].includes(orderStatus(o)));
  const revenue = counted.reduce((s, o) => s + o.total, 0);
  const avg = counted.length ? revenue / counted.length : 0;
  const countStatus = (st: string) => orders.filter((o) => orderStatus(o) === st).length;
  const inProgressCount = countStatus("inprogress");
  const customers = new Set(orders.map((o) => o.sender_phone)).size;

  const stats = [
    { label: "הזמנות היום", value: todayCount },
    { label: "הזמנות השבוע", value: weekCount },
    { label: 'סה"כ הכנסות', value: money(revenue) },
    { label: "ערך הזמנה ממוצע", value: money(avg) },
    { label: 'סה"כ הזמנות', value: orders.length },
    { label: "לקוחות שונים", value: customers },
  ];

  const needle = q.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    if (["pending", "inprogress", "paid", "failed"].includes(status) && orderStatus(o) !== status) return false;
    const key = dayKey(o.created_at);
    if (from && key < from) return false;
    if (to && key > to) return false;
    if (needle) {
      const hay =
        `${o.id} ${o.sender_name} ${o.sender_phone} ${o.sender_email} ${o.recipient_name}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const tabs = [
    { id: "all", label: "הכל", count: orders.length },
    { id: "pending", label: "ממתין", count: countStatus("pending") },
    { id: "inprogress", label: "בטיפול", count: inProgressCount },
    { id: "paid", label: "שולם", count: countStatus("paid") },
  ];
  const tabHref = (id: string) => {
    const p = new URLSearchParams();
    if (id !== "all") p.set("status", id);
    if (q) p.set("q", q);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    const qs = p.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <AdminNav active="orders" />

      {dbError && (
        <p className="text-sm text-red-600 mb-6">
          לא הצלחתי להתחבר למסד הנתונים. ודאו שמשתנה הסביבה DATABASE_URL מוגדר.
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-black/10 p-4">
            <p className="text-xs text-ink/60">{s.label}</p>
            <p className="text-xl font-semibold text-ink mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <SyncCrmButton />

      {inProgressCount > 0 && (
        <p className="text-sm text-sky-800 bg-sky-50 rounded-lg px-4 py-3 mb-6">
          יש {inProgressCount} הזמנות בטיפול
        </p>
      )}

      <div className="flex gap-2 mb-4">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={tabHref(t.id)}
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

      <form className="flex flex-wrap items-end gap-3 mb-6">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-ink/60 mb-1">חיפוש</label>
          <input
            name="q"
            defaultValue={q}
            placeholder="שם, טלפון, אימייל או מספר הזמנה"
            className="input w-full"
          />
        </div>
        <div>
          <label className="block text-xs text-ink/60 mb-1">מתאריך</label>
          <input type="date" name="from" defaultValue={from} className="input" />
        </div>
        <div>
          <label className="block text-xs text-ink/60 mb-1">עד תאריך</label>
          <input type="date" name="to" defaultValue={to} className="input" />
        </div>
        <button className="rounded-lg bg-accent text-white text-sm px-6 py-3">חיפוש</button>
        {(q || from || to) && (
          <Link
            href={status !== "all" ? `/admin?status=${status}` : "/admin"}
            className="text-sm text-ink/60 py-3"
          >
            נקה
          </Link>
        )}
      </form>

      {!dbError && filtered.length === 0 && (
        <p className="text-ink/60 text-sm">לא נמצאו הזמנות.</p>
      )}

      {filtered.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-black/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-black/[0.03] text-ink/60">
                <th className="text-right font-normal py-3 px-3">#</th>
                <th className="text-right font-normal py-3 px-3">לקוח</th>
                <th className="text-right font-normal py-3 px-3">תאריך ושעה</th>
                <th className="text-right font-normal py-3 px-3">סכום</th>
                <th className="text-right font-normal py-3 px-3">סטטוס</th>
                <th className="py-3 px-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-t border-black/10 hover:bg-black/[0.02]">
                  <td className="py-3 px-3 font-medium">#{o.id}</td>
                  <td className="py-3 px-3">
                    <p className="text-ink">{o.sender_name}</p>
                    <p className="text-xs text-ink/50">{o.city}</p>
                  </td>
                  <td className="py-3 px-3 text-ink/70">{formatDateTime(o.created_at)}</td>
                  <td className="py-3 px-3 text-ink">{money(o.total)}</td>
                  <td className="py-3 px-3">
                    <OrderStatusBadge order={o} />
                  </td>
                  <td className="py-3 px-3 text-end">
                    <Link
                      href={`/admin/orders/${o.id}`}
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
