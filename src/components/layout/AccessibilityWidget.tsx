"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

type Settings = {
  text: 0 | 1 | 2 | 3;
  contrast: boolean;
  gray: boolean;
  links: boolean;
  font: boolean;
  motion: boolean;
};

const DEFAULTS: Settings = { text: 0, contrast: false, gray: false, links: false, font: false, motion: false };
const STORAGE_KEY = "a11y-settings";
const TEXT_SIZES = ["100%", "112.5%", "125%", "150%"];

// Tiny external store so the saved choices are read after hydration without a mismatch.
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function readRaw(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}
function writeRaw(value: string) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: settings just won't persist */
  }
  listeners.forEach((l) => l());
}
function parse(raw: string): Settings {
  if (!raw) return DEFAULTS;
  try {
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

function apply(s: Settings) {
  const root = document.documentElement;
  root.style.fontSize = s.text ? TEXT_SIZES[s.text] : "";
  const filters = [s.gray && "grayscale(1)", s.contrast && "contrast(1.4)"].filter(Boolean);
  root.style.filter = filters.join(" ");
  root.classList.toggle("a11y-links", s.links);
  root.classList.toggle("a11y-font", s.font);
  root.classList.toggle("a11y-motion", s.motion);
  document.querySelectorAll("video").forEach((v) => {
    if (s.motion) v.pause();
  });
}

function AccessibilityIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="4.2" r="2.2" />
      <path d="M4 8.2c0-.6.5-1 1-1h14c.6 0 1 .4 1 1s-.4 1-1 1h-5v4.1l2.3 6.6c.2.5-.1 1.1-.6 1.3-.5.2-1.1-.1-1.3-.6L12 15.5l-1.4 5.1c-.2.5-.8.8-1.3.6-.5-.2-.8-.8-.6-1.3L11 13.3V9.2H5c-.6 0-1-.4-1-1z" />
    </svg>
  );
}

export default function AccessibilityWidget() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  const settings = parse(raw);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apply(settings);
  }, [raw]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = useCallback(
    (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      const isDefault = JSON.stringify(next) === JSON.stringify(DEFAULTS);
      writeRaw(isDefault ? "" : JSON.stringify(next));
    },
    [settings],
  );

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const toggles: { key: "contrast" | "gray" | "links" | "font" | "motion"; label: string }[] = [
    { key: "contrast", label: "ניגודיות גבוהה" },
    { key: "gray", label: "גווני אפור" },
    { key: "links", label: "הדגשת קישורים" },
    { key: "font", label: "גופן קריא" },
    { key: "motion", label: "עצירת אנימציות ווידאו" },
  ];

  const itemClass =
    "rounded-md border border-ink/30 px-3 py-2.5 text-center text-sm text-ink transition-colors hover:bg-accent-soft";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="תפריט נגישות"
        aria-expanded={open}
        aria-controls="a11y-panel"
        className="fixed bottom-6 left-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#1f4fbf] text-white shadow-xl transition-transform hover:scale-110"
      >
        <AccessibilityIcon />
      </button>

      {open && (
        <div
          id="a11y-panel"
          ref={panelRef}
          role="dialog"
          aria-label="תפריט נגישות"
          tabIndex={-1}
          className="fixed bottom-24 left-6 z-[60] w-[min(20rem,calc(100vw-3rem))] rounded-xl border border-ink/20 bg-paper p-4 text-ink shadow-2xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-lg">נגישות</h2>
            <button
              type="button"
              onClick={close}
              aria-label="סגירת תפריט הנגישות"
              className="flex h-9 w-9 items-center justify-center rounded-md text-xl hover:bg-accent-soft"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={itemClass}
              disabled={settings.text >= 3}
              onClick={() => update({ text: Math.min(3, settings.text + 1) as Settings["text"] })}
            >
              הגדלת טקסט +
            </button>
            <button
              type="button"
              className={itemClass}
              disabled={settings.text <= 0}
              onClick={() => update({ text: Math.max(0, settings.text - 1) as Settings["text"] })}
            >
              הקטנת טקסט −
            </button>
            {toggles.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={settings[t.key]}
                className={`${itemClass} ${settings[t.key] ? "!bg-ink !text-paper" : ""}`}
                onClick={() => update({ [t.key]: !settings[t.key] })}
              >
                {t.label}
              </button>
            ))}
            <button type="button" className={itemClass} onClick={() => writeRaw("")}>
              איפוס הגדרות
            </button>
          </div>

          <Link
            href="/accessibility"
            onClick={() => setOpen(false)}
            className="mt-3 block text-center text-sm underline underline-offset-4"
          >
            הצהרת נגישות
          </Link>
        </div>
      )}
    </>
  );
}
