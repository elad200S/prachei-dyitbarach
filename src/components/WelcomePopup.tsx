"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { COUPON_CODE, COUPON_PERCENT } from "@/lib/coupon";

const DISMISSED_KEY = "welcome-popup-dismissed-at";
const REGISTERED_KEY = "welcome-popup-registered";
const COMEBACK_MS = 7 * 24 * 60 * 60 * 1000; // show again a week after closing without registering

export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(REGISTERED_KEY)) return;
      const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY) ?? 0);
      if (dismissedAt && Date.now() - dismissedAt < COMEBACK_MS) return;
    } catch {
      return;
    }
    const t = setTimeout(() => setOpen(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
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
        localStorage.setItem(REGISTERED_KEY, "1");
      } catch {}
    } catch {
      setError("שגיאה, נסו שוב");
    }
    setSending(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 backdrop-blur-[2px] px-4 animate-[popfade_.35s_ease-out]"
      onClick={close}
    >
      <style>{`@keyframes popfade{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}`}</style>
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-paper shadow-2xl text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="סגירה"
          onClick={close}
          className="absolute top-4 left-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-ink/70 hover:bg-white hover:text-ink transition-colors"
        >
          <X size={18} />
        </button>

        <div className="bg-accent-soft pt-9 pb-14 px-8">
          <p className="text-sm tracking-wide text-accent/80 mb-1">מתנה קטנה בשבילכם</p>
          <p className="font-serif font-bold text-accent leading-none text-7xl">{COUPON_PERCENT}%</p>
          <p className="font-serif font-bold text-accent text-2xl mt-2">הנחה לקנייה הבאה</p>
        </div>

        <div className="-mt-9 flex justify-center">
          <img
            src="/categories/rose-circle.png"
            alt=""
            className="h-[72px] w-[72px] rounded-full border-4 border-paper bg-paper shadow-md"
          />
        </div>

        <div className="px-8 pt-4 pb-8">
          {done ? (
            <>
              <h2 className="font-serif font-bold text-2xl text-ink mb-2">תודה שנרשמתם!</h2>
              <p className="text-ink/70 mb-5">הקוד שלכם לקנייה הבאה:</p>
              <p
                className="inline-block rounded-xl border-2 border-dashed border-accent bg-accent-soft/50 px-8 py-3 text-2xl font-bold tracking-widest text-accent mb-4"
                dir="ltr"
              >
                {COUPON_CODE}
              </p>
              <p className="text-sm text-ink/60">מזינים אותו בעמוד ההזמנה ומקבלים {COUPON_PERCENT}% הנחה.</p>
              <button
                onClick={close}
                className="mt-6 w-full rounded-full bg-accent py-3.5 text-white font-medium hover:brightness-110 transition-all"
              >
                להמשך קניות
              </button>
            </>
          ) : (
            <>
              <p className="text-ink/75 mb-5">
                הירשמו באתר וקבלו קוד קופון אישי, עם פרחים טריים ישר מהחנות בחולון.
              </p>
              <form onSubmit={submit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="האימייל שלכם"
                  dir="ltr"
                  className="w-full rounded-full border border-black/15 bg-white px-6 py-3.5 text-center text-ink placeholder:text-ink/40 focus:border-accent focus:outline-none"
                />
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full rounded-full bg-accent py-3.5 text-white font-medium hover:brightness-110 transition-all disabled:opacity-60"
                >
                  {sending ? "שולח..." : `אני רוצה ${COUPON_PERCENT}% הנחה`}
                </button>
              </form>
              <button onClick={close} className="mt-4 text-sm text-ink/50 hover:text-ink transition-colors">
                אולי בפעם אחרת
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
