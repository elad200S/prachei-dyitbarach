"use client";

import { useState } from "react";

export default function SyncCrmButton() {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  const run = async () => {
    setState("loading");
    const res = await fetch("/api/admin/sync-crm", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setState("ok");
      setMessage(`נשלחו ${data.orders} הזמנות ו-${data.carts} עגלות ל-CRM`);
    } else {
      setState("error");
      setMessage(data.error ?? "השליחה נכשלה");
    }
  };

  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={run}
        disabled={state === "loading"}
        className="text-sm rounded-lg border border-accent text-accent px-4 py-2 hover:bg-accent hover:text-white transition-colors disabled:opacity-50"
      >
        {state === "loading" ? "שולח..." : "שליחת הכל ל-CRM"}
      </button>
      {message && (
        <span className={`text-sm ${state === "error" ? "text-red-600" : "text-green-700"}`}>{message}</span>
      )}
    </div>
  );
}
