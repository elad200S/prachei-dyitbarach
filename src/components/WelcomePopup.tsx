"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { COUPON_CODE, COUPON_PERCENT } from "@/lib/coupon";

const SEEN_KEY = "welcome-popup-seen";

export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return;
    }
    const t = setTimeout(() => setOpen(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "הרשמה לאתר",
          email,
          message: `נרשם/ה לקבלת ${COUPON_PERCENT}% הנחה`,
          path: window.location.pathname,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error ?? "שגיאה, נסו שוב");
        setSending(false);
        return;
      }
      setDone(true);
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {}
    } catch {
      setError("שגיאה, נסו שוב");
    }
    setSending(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-sm bg-paper p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button aria-label="סגירה" onClick={close} className="absolute top-3 left-3 text-ink/60 hover:text-ink">
          <X size={20} />
        </button>
        {done ? (
          <>
            <h2 className="font-serif font-bold text-2xl text-ink mb-3">תודה שנרשמתם!</h2>
            <p className="text-ink/70 mb-4">קוד הקופון שלכם לקנייה הבאה:</p>
            <p className="text-2xl font-bold tracking-widest text-accent mb-4" dir="ltr">{COUPON_CODE}</p>
            <p className="text-sm text-ink/60">מזינים אותו בעמוד ההזמנה וזוכים ב-{COUPON_PERCENT}% הנחה.</p>
          </>
        ) : (
          <>
            <h2 className="font-serif font-bold text-2xl text-ink mb-3">הירשמו באתר וקבלו {COUPON_PERCENT}% הנחה לקנייה הבאה</h2>
            <form onSubmit={submit} className="space-y-3 mt-5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="האימייל שלכם"
                dir="ltr"
                className="input w-full"
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="w-full bg-ink text-white py-3 hover:bg-ink/85 transition-colors disabled:opacity-60"
              >
                {sending ? "שולח..." : "הרשמה וקבלת הקופון"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
