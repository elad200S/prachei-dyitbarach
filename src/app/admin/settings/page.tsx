import { getSiteSettings, type SiteSettings } from "@/lib/db";
import AdminNav from "../AdminNav";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  let settings: SiteSettings = {
    business_name: "",
    logo_url: "",
    contact_phone: "",
    contact_email: "",
    seo_title: "",
    seo_description: "",
    seo_keywords: "",
    favicon_url: "",
  };
  let dbError = false;

  try {
    settings = await getSiteSettings();
  } catch {
    dbError = true;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <AdminNav active="settings" />

      {dbError ? (
        <p className="text-sm text-red-600">לא הצלחתי להתחבר למסד הנתונים.</p>
      ) : (
        <>
          <p className="text-sm text-ink/60 mb-6">פרטי העסק שמוצגים בפאנל ובדף &quot;בקרוב&quot;.</p>
          <SettingsForm initial={settings} />
        </>
      )}
    </div>
  );
}
