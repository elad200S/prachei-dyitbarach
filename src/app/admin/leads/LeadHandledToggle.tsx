"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LeadHandledToggle({ id, initialHandled }: { id: number; initialHandled: boolean }) {
  const router = useRouter();
  const [handled, setHandled] = useState(initialHandled);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    const next = !handled;
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handled: next }),
    });
    setLoading(false);
    if (res.ok) {
      setHandled(next);
      router.refresh();
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`text-[11px] tracked-xs uppercase px-3 py-1.5 transition-colors disabled:opacity-50 ${
        handled ? "bg-black/5 text-ink/60" : "bg-ink text-paper"
      }`}
    >
      {handled ? "החזר לממתין" : "סמן כטופל"}
    </button>
  );
}
