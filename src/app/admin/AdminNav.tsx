import Link from "next/link";
import LogoutButton from "./LogoutButton";

const tabs = [
  { key: "orders", href: "/admin", label: "הזמנות" },
  { key: "carts", href: "/admin/carts", label: "עגלות" },
  { key: "products", href: "/admin/products", label: "מוצרים" },
  { key: "traffic", href: "/admin/traffic", label: "תנועה באתר" },
];

export default function AdminNav({ active }: { active: "orders" | "carts" | "products" | "traffic" }) {
  return (
    <div className="flex items-center justify-between border-b border-black/10 mb-8">
      <nav className="flex gap-6">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`-mb-px border-b-2 pb-3 text-sm ${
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
  );
}
