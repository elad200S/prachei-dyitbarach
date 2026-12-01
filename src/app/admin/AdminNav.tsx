import Link from "next/link";
import LogoutButton from "./LogoutButton";
import { getAdminSession } from "@/lib/adminAuth";
import { getSiteSettings } from "@/lib/db";

const tabs = [
  { key: "orders", href: "/admin", label: "הזמנות" },
  { key: "carts", href: "/admin/carts", label: "עגלות" },
  { key: "products", href: "/admin/products", label: "מוצרים" },
  { key: "leads", href: "/admin/leads", label: "פניות" },
  { key: "traffic", href: "/admin/traffic", label: "תנועה באתר" },
  { key: "settings", href: "/admin/settings", label: "הגדרות" },
];

export default async function AdminNav({
  active,
}: {
  active: "orders" | "carts" | "products" | "leads" | "traffic" | "settings" | "users";
}) {
  const session = await getAdminSession().catch(() => null);
  const settings = await getSiteSettings().catch(() => null);
  const items =
    session?.role === "admin" ? [...tabs, { key: "users", href: "/admin/users", label: "משתמשים" }] : tabs;
  return (
    <div className="mb-8">
      {settings?.business_name && (
        <p className="font-serif text-lg text-ink mb-3">{settings.business_name}</p>
      )}
      <div className="flex items-center justify-between border-b border-black/10">
        <nav className="flex gap-6 overflow-x-auto">
          {items.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              className={`-mb-px border-b-2 pb-3 text-sm whitespace-nowrap ${
                active === t.key
                  ? "border-accent text-ink font-medium"
                  : "border-transparent text-ink/50 hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="pb-3">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
