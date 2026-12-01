"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const VISITOR_KEY = "visitor_id";

function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "anonymous-" + Math.random().toString(36).slice(2, 12);
  }
}

// Anonymous first-party page-view counter: no IP, no cookies, no personal data.
export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const payload = JSON.stringify({
      path: pathname,
      referrer: document.referrer,
      visitor: getVisitorId(),
    });
    try {
      navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }));
    } catch {
      // Tracking must never affect the shop.
    }
  }, [pathname]);

  return null;
}
