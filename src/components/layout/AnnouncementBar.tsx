"use client";

import { useEffect, useState } from "react";
import { useDeliveryStatus } from "@/lib/useDeliveryStatus";

export default function AnnouncementBar() {
  const status = useDeliveryStatus();
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const messages = [
    status?.message ?? "משלוח היום בחולון והסביבה",
    "10% הנחה לחיילים ולכוחות הביטחון · בקנייה בחנות ובהצגת תעודה",
    "צילום הזר לפני משלוח",
    "תשלום בביט או בתיאום בוואטסאפ · מענה אישי",
  ];

  // Reduced motion: no scrolling, just the messages wrapped on one line.
  if (reduced) {
    return (
      <div className="bg-accent text-center py-2 px-4 overflow-hidden" aria-live="off">
        <p className="text-[11px] tracked-xs text-white leading-4">{messages.join(" · ")}</p>
      </div>
    );
  }

  // One "half" holds the messages twice so it is wider than any normal screen, and the whole
  // track is two halves, so the loop is seamless (the animation moves by exactly one half).
  const half = [...messages, ...messages];
  const track = [...half, ...half];

  return (
    <div className="group bg-accent h-8 overflow-hidden" dir="ltr" aria-label="הודעות ומבצעים">
      <div className="flex w-max h-full items-center animate-marquee-rtl group-hover:[animation-play-state:paused]" style={{ animationDuration: "45s" }}>
        {track.map((m, i) => (
          <span
            key={i}
            dir="rtl"
            aria-hidden={i >= messages.length}
            className="flex items-center shrink-0 text-[11px] tracked-xs text-white leading-4 whitespace-nowrap"
          >
            {m}
            <span className="mx-12 sm:mx-20 text-white/50" aria-hidden="true">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
