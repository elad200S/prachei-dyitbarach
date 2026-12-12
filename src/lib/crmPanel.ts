import {
  createAdminUser,
  deleteAdminUser,
  getSiteSettings,
  getTrafficStats,
  listAdminUsers,
  listLeads,
  saveSiteSettings,
  setLeadHandled,
} from "@/lib/db";
import { hashPassword } from "@/lib/adminPassword";

interface Command {
  action: string;
  id?: unknown;
  value?: unknown;
  data?: Record<string, unknown>;
}

interface Result {
  status: number;
  body: Record<string, unknown>;
}

const ok = (body: Record<string, unknown> = {}): Result => ({ status: 200, body: { ok: true, ...body } });
const fail = (status: number, error: string): Result => ({ status, body: { ok: false, error } });
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);

// Leads, traffic, settings and users, as managed from the CRM. Returns null for other actions.
export async function runPanelCommand({ action, id, value, data }: Command): Promise<Result | null> {
  switch (action) {
    case "list_leads":
      return ok({ leads: await listLeads() });

    case "set_lead_handled": {
      if (!Number.isInteger(Number(id))) return fail(400, "invalid id");
      await setLeadHandled(Number(id), Boolean(value));
      return ok();
    }

    case "get_traffic":
      return ok({ traffic: await getTrafficStats() });

    case "get_settings":
      return ok({ settings: await getSiteSettings() });

    case "save_settings": {
      const logoUrl = clip(data?.logo_url, 500);
      if (logoUrl && !/^(https?:\/\/|\/)/.test(logoUrl)) return fail(400, "כתובת הלוגו חייבת להתחיל ב-https:// או ב-/");
      const faviconUrl = clip(data?.favicon_url, 500);
      if (faviconUrl && !/^(https?:\/\/|\/)/.test(faviconUrl)) return fail(400, "כתובת האייקון חייבת להתחיל ב-https:// או ב-/");
      await saveSiteSettings({
        seo_title: clip(data?.seo_title, 120),
        seo_description: clip(data?.seo_description, 320),
        seo_keywords: clip(data?.seo_keywords, 300),
        favicon_url: faviconUrl,
        business_name: clip(data?.business_name, 120),
        logo_url: logoUrl,
        contact_phone: clip(data?.contact_phone, 30),
        contact_email: clip(data?.contact_email, 150),
      });
      return ok();
    }

    case "list_users": {
      const users = await listAdminUsers();
      // Never send password hashes out of the site.
      return ok({ users: users.map(({ id, email, role, created_at }) => ({ id, email, role, created_at })) });
    }

    case "create_user": {
      const email = clip(data?.email, 150) ?? "";
      const password = typeof data?.password === "string" ? data.password : "";
      const role = data?.role;
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail(400, "אימייל לא תקין");
      if (password.length < 8) return fail(400, "הסיסמה חייבת להכיל לפחות 8 תווים");
      if (role !== "admin" && role !== "owner") return fail(400, "תפקיד לא תקין");
      try {
        await createAdminUser(email, hashPassword(password), role);
      } catch (error) {
        if (String(error).includes("duplicate key")) return fail(409, "משתמש עם האימייל הזה כבר קיים");
        throw error;
      }
      return ok();
    }

    case "delete_user": {
      if (!Number.isInteger(Number(id))) return fail(400, "invalid id");
      await deleteAdminUser(Number(id));
      return ok();
    }

    default:
      return null;
  }
}
