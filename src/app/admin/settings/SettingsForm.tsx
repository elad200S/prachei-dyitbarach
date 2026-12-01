"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteSettings } from "@/lib/db";

const FIELDS: { key: keyof SiteSettings; label: string; placeholder?: string; dir?: "ltr" }[] = [
  { key: "business_name", label: "שם העסק" },
  { key: "logo_url", label: "כתובת לוגו", placeholder: "https://... או /logo.png", dir: "ltr" },
  { key: "contact_phone", label: "טלפון ליצירת קשר", dir: "ltr" },
  { key: "contact_email", label: "אימייל ליצירת קשר", dir: "ltr" },
];

export default function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [values, setValues] = useState<SiteSettings>(initial);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "שגיאה בשמירה");
      return;
    }
    setMessage("נשמר");
    router.refresh();
  };

  return (
    <form onSubmit={save} className="space-y-4 max-w-md">
      {FIELDS.map((f) => (
        <div key={f.key}>
          <label className="block text-xs text-ink/60 mb-1">{f.label}</label>
          <input
            value={values[f.key]}
            onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            placeholder={f.placeholder}
            dir={f.dir}
            className="input w-full"
          />
        </div>
      ))}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}
      <button
        type="submit"
        disabled={busy}
        className="bg-ink text-paper text-xs tracked-xs uppercase px-6 py-3 hover:bg-ink/85 transition-colors disabled:opacity-50"
      >
        {busy ? "שומר..." : "שמירה"}
      </button>
    </form>
  );
}
