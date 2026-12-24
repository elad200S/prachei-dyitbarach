"use client";

import { useEffect } from "react";

const KEY = "utm_params";

// Remembers the campaign tags from the landing URL (first visit in this session),
// so they are still known when the visitor later submits the contact form.
export default function UtmCapture() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
      const q = new URLSearchParams(window.location.search);
      const utm = {
        campaign: q.get("utm_campaign") ?? "",
        utm_source: q.get("utm_source") ?? "",
        utm_medium: q.get("utm_medium") ?? "",
        utm_content: q.get("utm_content") ?? "",
        utm_term: q.get("utm_term") ?? "",
        landing_page: window.location.pathname,
      };
      if (utm.campaign || utm.utm_source || utm.utm_medium || utm.utm_content || utm.utm_term) {
        sessionStorage.setItem(KEY, JSON.stringify(utm));
      }
    } catch {
      // storage blocked: the lead is simply saved without campaign data
    }
  }, []);
  return null;
}

export function readUtm(): Partial<Record<"campaign" | "utm_source" | "utm_medium" | "utm_content" | "utm_term" | "landing_page", string>> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "") ?? {};
  } catch {
    return {};
  }
}
