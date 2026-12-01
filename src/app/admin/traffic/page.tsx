import Link from "next/link";
import { getTrafficStats } from "@/lib/db";
import LogoutButton from "../LogoutButton";

export const dynamic = "force-dynamic";

function StatCard({ label, views, visitors }: { label: string; views: number; visitors: number }) {
  return (
    <div className="border border-black/10 p-4">
      <div className="text-sm text-ink/60 mb-1">{label}</div>
      <div className="font-serif text-3xl text-ink">{visitors}</div>
      <div className="text-xs text-ink/60">מבקרים · {views} צפיות</div>
    </div>
  );
}

export default async function AdminTrafficPage() {
  let stats: Awaited<ReturnType<typeof getTrafficStats>> | null = null;
  let dbError = false;

  try {
    stats = await getTrafficStats();
  } catch {
    dbError = true;
  }

  const maxDaily = stats ? Math.max(1, ...stats.daily.map((d) => d.views)) : 1;
  const maxPage = stats ? Math.max(1, ...stats.topPages.map((p) => p.views)) : 1;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-ink">תנועה באתר</h1>
          <div className="flex gap-4">
            <Link href="/admin" className="text-sm text-ink/60 hover:text-ink">
              ← ניהול הזמנות
            </Link>
            <Link href="/admin/carts" className="text-sm text-ink/60 hover:text-ink">
              עגלות נטושות ←
            </Link>
            <Link href="/admin/products" className="text-sm text-ink/60 hover:text-ink">
              ניהול מוצרים ←
            </Link>
          </div>
        </div>
        <LogoutButton />
      </div>

      {dbError && (
        <p className="text-sm text-red-600 mb-6">
          לא הצלחתי להתחבר למסד הנתונים. ודאו שמשתנה הסביבה DATABASE_URL מוגדר.
        </p>
      )}

      {stats && (
        <>
          <p className="text-sm text-ink/60 mb-6">
            מדידה אנונימית של כניסות לאתר (ללא IP ופרטים אישיים). מתחילה להצטבר מרגע העלאת המערכת.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <StatCard label="היום" {...stats.today} />
            <StatCard label="7 ימים אחרונים" {...stats.week} />
            <StatCard label="30 ימים אחרונים" {...stats.month} />
          </div>

          <h2 className="font-serif text-xl text-ink mb-3">14 ימים אחרונים</h2>
          {stats.daily.length === 0 ? (
            <p className="text-ink/60 text-sm mb-10">עדיין אין נתונים.</p>
          ) : (
            <div className="border border-black/10 mb-10">
              {stats.daily.map((d) => (
                <div key={d.day} className="flex items-center gap-3 px-3 py-2 border-t first:border-t-0 border-black/10 text-sm">
                  <span className="w-24 text-ink/70 shrink-0" dir="ltr">{d.day}</span>
                  <div className="flex-1 h-2 bg-black/5">
                    <div className="h-2 bg-ink" style={{ width: `${(d.views / maxDaily) * 100}%` }} />
                  </div>
                  <span className="w-28 text-ink text-left shrink-0">
                    {d.visitors} מבקרים · {d.views}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="font-serif text-xl text-ink mb-3">הדפים הפופולריים (30 יום)</h2>
              {stats.topPages.length === 0 ? (
                <p className="text-ink/60 text-sm">עדיין אין נתונים.</p>
              ) : (
                <div className="border border-black/10">
                  {stats.topPages.map((p) => (
                    <div key={p.path} className="px-3 py-2 border-t first:border-t-0 border-black/10 text-sm">
                      <div className="flex justify-between gap-3">
                        <span className="text-ink truncate" dir="ltr">{p.path}</span>
                        <span className="text-ink/70 shrink-0">{p.views}</span>
                      </div>
                      <div className="h-1 bg-black/5 mt-1">
                        <div className="h-1 bg-ink/60" style={{ width: `${(p.views / maxPage) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-8">
              <div>
                <h2 className="font-serif text-xl text-ink mb-3">מקורות תנועה</h2>
                {stats.referrers.length === 0 ? (
                  <p className="text-ink/60 text-sm">עדיין אין נתונים.</p>
                ) : (
                  <div className="border border-black/10">
                    {stats.referrers.map((r) => (
                      <div key={r.host} className="flex justify-between px-3 py-2 border-t first:border-t-0 border-black/10 text-sm">
                        <span className="text-ink">{r.host}</span>
                        <span className="text-ink/70">{r.views}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-serif text-xl text-ink mb-3">מכשירים</h2>
                {stats.devices.length === 0 ? (
                  <p className="text-ink/60 text-sm">עדיין אין נתונים.</p>
                ) : (
                  <div className="border border-black/10">
                    {stats.devices.map((d) => (
                      <div key={d.device} className="flex justify-between px-3 py-2 border-t first:border-t-0 border-black/10 text-sm">
                        <span className="text-ink">{d.device === "mobile" ? "נייד" : "מחשב"}</span>
                        <span className="text-ink/70">{d.views}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
