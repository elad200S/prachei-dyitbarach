"use client";

import { useState } from "react";
import { readUtm } from "@/components/analytics/UtmCapture";
import { usePathname } from "next/navigation";

// Reusable public contact form. Messages land in the admin panel under "פניות".
export default function ContactForm() {
  const pathname = usePathname();
  const [fields, setFields] = useState({ name: "", phone: "", email: "", message: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, ...readUtm(), path: pathname }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "שגיאה בשליחה");
      setStatus("idle");
      return;
    }
    setStatus("sent");
  };

  if (status === "sent") {
    return <p className="text-ink">תודה! קיבלנו את הפנייה ונחזור אליכם בהקדם.</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-4 max-w-md">
      <input
        required
        value={fields.name}
        onChange={(e) => setFields({ ...fields, name: e.target.value })}
        placeholder="שם מלא"
        className="input"
      />
      <input
        value={fields.phone}
        onChange={(e) => setFields({ ...fields, phone: e.target.value })}
        placeholder="טלפון"
        dir="ltr"
        className="input"
      />
      <input
        type="email"
        value={fields.email}
        onChange={(e) => setFields({ ...fields, email: e.target.value })}
        placeholder="אימייל"
        dir="ltr"
        className="input"
      />
      <textarea
        value={fields.message}
        onChange={(e) => setFields({ ...fields, message: e.target.value })}
        placeholder="איך נוכל לעזור?"
        rows={4}
        className="input"
      />
      {/* Honeypot: hidden from people, filled by bots. */}
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={fields.website}
        onChange={(e) => setFields({ ...fields, website: e.target.value })}
        className="hidden"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="bg-ink text-paper text-xs tracked-xs uppercase px-6 py-3 hover:bg-ink/85 transition-colors disabled:opacity-50"
      >
        {status === "sending" ? "שולח..." : "שליחה"}
      </button>
    </form>
  );
}
