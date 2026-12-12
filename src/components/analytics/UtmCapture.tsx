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
      };
      if (utm.campaign || utm.utm_source || utm.utm_medium) {
        sessionStorage.setItem(KEY, JSON.stringify(utm));
      }
    } catch {
      // storage blocked: the lead is simply saved without campaign data
    }
  }, []);
  return null;
}

export function readUtm(): { campaign: string; utm_source: string; utm_medium: string } {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "") ?? {};
  } catch {
    return { campaign: "", utm_source: "", utm_medium: "" };
  }
}
