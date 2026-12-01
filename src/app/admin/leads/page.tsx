import { listLeads } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { toWhatsAppLink } from "@/lib/contact";
import AdminNav from "../AdminNav";
import LeadHandledToggle from "./LeadHandledToggle";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  let leads: Awaited<ReturnType<typeof listLeads>> = [];
  let dbError = false;

  try {
    leads = await listLeads();
  } catch {
    dbError = true;
  }

  const pending = leads.filter((l) => !l.handled).length;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <AdminNav active="leads" />

      <p className="text-sm text-ink/60 mb-6">
        פניות שהתקבלו מטופס יצירת הקשר באתר. {pending > 0 ? `${pending} ממתינות לטיפול.` : "אין פניות ממתינות."}
      </p>

      {dbError && (
        <p className="text-sm text-red-600 mb-6">
          לא הצלחתי להתחבר למסד הנתונים. ודאו שמשתנה הסביבה DATABASE_URL מוגדר.
        </p>
      )}

      {!dbError && leads.length === 0 && <p className="text-ink/60 text-sm">עדיין אין פניות.</p>}

      {leads.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-black/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-black/[0.03] text-ink/60">
                <th className="text-right font-normal py-3 px-3">שם</th>
                <th className="text-right font-normal py-3 px-3">פרטי קשר</th>
                <th className="text-right font-normal py-3 px-3">הודעה</th>
                <th className="text-right font-normal py-3 px-3">התקבל</th>
                <th className="py-3 px-3" />
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-t border-black/10 align-top hover:bg-black/[0.02]">
                  <td className="py-3 px-3 text-ink">{l.name}</td>
                  <td className="py-3 px-3 text-ink/80">
                    {l.phone && (
                      <p>
                        <a href={toWhatsAppLink(l.phone)} target="_blank" rel="noreferrer" className="text-accent hover:underline" dir="ltr">
                          {l.phone}
                        </a>
                      </p>
                    )}
                    {l.email && (
                      <p dir="ltr" className="text-right">
                        {l.email}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-3 text-ink/80 max-w-xs whitespace-pre-wrap">{l.message || "-"}</td>
                  <td className="py-3 px-3 text-ink/70 whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                  <td className="py-3 px-3 text-end">
                    <LeadHandledToggle id={l.id} initialHandled={l.handled} />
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
