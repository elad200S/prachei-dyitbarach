import { Resend } from "resend";
import type { NewLead } from "./db";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const row = (label: string, value: string) =>
  value
    ? `<tr><td style="padding:4px 0;color:#8a8a8a;width:90px;" valign="top">${label}</td><td style="padding:4px 0;">${escapeHtml(value)}</td></tr>`
    : "";

// Tells the business owner that a new contact-form message arrived.
// Never throws: a failed email must not lose the lead that was already saved.
export async function sendLeadNotificationEmail(lead: NewLead) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.warn("RESEND_API_KEY or ORDER_NOTIFY_EMAIL not set — skipping lead email");
    return;
  }
  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: "פניות באתר <orders@prachei-dyitbarach.co.il>",
      to,
      subject: `פנייה חדשה מ-${lead.name.replace(/[\r\n]/g, " ")}`,
      html: `
        <div dir="rtl" style="font-family: Arial, sans-serif;max-width:480px;margin:0 auto;padding:20px;color:#121212;">
          <h2 style="margin:0 0 16px;">פנייה חדשה מהאתר</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
            ${row("שם", lead.name)}
            ${row("טלפון", lead.phone)}
            ${row("אימייל", lead.email)}
            ${row("הודעה", lead.message)}
            ${row("מאיזה עמוד", lead.sourcePath ?? "")}
            ${row("קמפיין", lead.campaign ?? "")}
            ${row("מקור", lead.utmSource ?? "")}
            ${row("מדיום", lead.utmMedium ?? "")}
            ${row("תוכן מודעה", lead.utmContent ?? "")}
            ${row("מילת חיפוש", lead.utmTerm ?? "")}
            ${row("דף נחיתה", lead.landingPage ?? "")}
          </table>
        </div>`,
    });
  } catch (error) {
    console.error("Failed to send lead email", error);
  }
}
