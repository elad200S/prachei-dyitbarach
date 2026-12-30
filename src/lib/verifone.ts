// Verifone (GreenBox) hosted Checkout. Server-side only: never import this
// from a client component, it reads secrets from the environment.

export function cardPaymentsEnabled(): boolean {
  return (
    (process.env.NEXT_PUBLIC_CARD_PAYMENTS === "1" ||
      process.env.NEXT_PUBLIC_CARD_PAYMENTS === "link") &&
    Boolean(
      process.env.VERIFONE_BASE_URL &&
        process.env.VERIFONE_USER_ID &&
        process.env.VERIFONE_API_KEY &&
        process.env.VERIFONE_ENTITY_ID &&
        process.env.VERIFONE_PAYMENT_CONTRACT_ID
    )
  );
}

function authHeader(): string {
  const token = Buffer.from(
    `${process.env.VERIFONE_USER_ID}:${process.env.VERIFONE_API_KEY}`
  ).toString("base64");
  return `Basic ${token}`;
}

function baseUrl(): string {
  return (process.env.VERIFONE_BASE_URL ?? "").replace(/\/+$/, "");
}

// Verifone rejects characters outside a small set (e.g. the Hebrew geresh in
// "ד׳"), so swap the common ones and drop the rest.
function clean(value: string): string {
  return value
    .replace(/\u05F3/g, "'")
    .replace(/\u05F4/g, "")
    .replace(/[^\p{L}\p{M}\p{N} .,'_\-+;:/#$%^&*()!@={}[\]|?~`]/gu, "")
    .trim();
}

export interface CreatedCheckout {
  id: string;
  url: string;
}

export async function createCheckout(input: {
  orderId: number;
  totalShekels: number;
  returnUrl?: string;
  customer: { fullName: string; email: string; street: string; city: string };
}): Promise<CreatedCheckout> {
  const threedsContract = process.env.VERIFONE_THREEDS_CONTRACT_ID;

  const [firstName, ...rest] = input.customer.fullName.trim().split(/\s+/);
  const card = {
    // Israeli contracts require a credit term; STANDARD is a regular one-time sale.
    credit_term: "STANDARD",
    payment_contract_id: process.env.VERIFONE_PAYMENT_CONTRACT_ID,
    ...(threedsContract
      ? {
          mode: "3DS_PAYMENT",
          threed_secure: { enabled: true, threeds_contract_id: threedsContract },
        }
      : { mode: "PAYMENT" }),
  };

  const body: Record<string, unknown> = {
    entity_id: process.env.VERIFONE_ENTITY_ID,
    // Verifone amounts are in minor units (agorot).
    amount: Math.round(input.totalShekels * 100),
    currency_code: "ILS",
    merchant_reference: `ORDER-${input.orderId}`,
    interaction_type: "HPP",
    // 3-D Secure needs the cardholder's details on the checkout.
    customer_details: {
      entity_id: process.env.VERIFONE_ENTITY_ID,
      email_address: input.customer.email,
      billing: {
        first_name: clean(firstName ?? "") || "-",
        last_name: clean(rest.join(" ")) || clean(firstName ?? "") || "-",
        address_1: clean(input.customer.street) || "-",
        city: clean(input.customer.city) || "-",
        country_code: "IL",
      },
    },
    configurations: { card },
    i18n: { default_language: "he" },
  };
  // Verifone requires https for the return URL.
  if (input.returnUrl?.startsWith("https://")) body.return_url = input.returnUrl;

  const res = await fetch(`${baseUrl()}/v2/checkout`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    throw new Error(`Verifone create checkout failed (${res.status}): ${JSON.stringify(data).slice(0, 500)}`);
  }
  return { id: data.id, url: data.url ?? data.redirect_url };
}

const PAID_STATUSES = ["APPROVED", "AUTHORISED", "COMPLETED", "SETTLED", "CONFIRMED"];
const FAILED_STATUSES = ["DECLINED", "FAILED", "REJECTED", "TIMED_OUT", "EXPIRED", "CANCELLED"];

// The transaction API lives next to the checkout service (".../oidc").
function apiHost(): string {
  return baseUrl().replace(/\/checkout-service$/, "");
}

// Reads the transaction Verifone reports and checks that it really is the
// payment for this order (the transaction id in the return URL is user-controlled).
export async function verifyTransaction(
  transactionId: string,
  orderId: number,
  expectedShekels: number
): Promise<CheckoutStatus> {
  const res = await fetch(`${apiHost()}/api/v2/transaction/${encodeURIComponent(transactionId)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Verifone read transaction failed (${res.status}): ${JSON.stringify(data).slice(0, 500)}`);
  }
  const none = { paid: false, failed: false, transactionId: null };
  if (data.merchant_reference !== `ORDER-${orderId}`) return none;
  if (data.entity_id && data.entity_id !== process.env.VERIFONE_ENTITY_ID) return none;

  // Unclear from the docs whether amount is in shekels or agorot: accept either.
  const amount = Number(data.amount);
  const amountOk = amount === expectedShekels || amount === Math.round(expectedShekels * 100);
  const status = String(data.transaction_status ?? "").toUpperCase();

  if (FAILED_STATUSES.includes(status)) return { paid: false, failed: true, transactionId: data.id ?? transactionId };
  if (PAID_STATUSES.includes(status) && data.reason_code === "0000" && amountOk) {
    return {
      paid: true,
      failed: false,
      transactionId: data.id ?? transactionId,
      approvalCode: data.authorization_code ?? null,
      rrn: data.rrn ?? null,
    };
  }
  return none;
}

export interface CheckoutStatus {
  paid: boolean;
  failed: boolean;
  transactionId: string | null;
  // The acquirer's approval number and retrieval reference, for reconciling with the credit card company.
  approvalCode?: string | null;
  rrn?: string | null;
}

// Reads the approval number (authorization code) and RRN Verifone reports for a transaction.
export async function readApproval(transactionId: string): Promise<{ approvalCode: string | null; rrn: string | null }> {
  const res = await fetch(`${apiHost()}/api/v2/transaction/${encodeURIComponent(transactionId)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { approvalCode: null, rrn: null };
  return { approvalCode: data.authorization_code ?? null, rrn: data.rrn ?? null };
}

export async function getCheckoutStatus(checkoutId: string): Promise<CheckoutStatus> {
  const res = await fetch(`${baseUrl()}/v2/checkout/${encodeURIComponent(checkoutId)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Verifone read checkout failed (${res.status}): ${JSON.stringify(data).slice(0, 500)}`);
  }
  const events: { type?: string; id?: string }[] = Array.isArray(data.events) ? data.events : [];
  const success = events.find((e) => e.type === "TRANSACTION_SUCCESS");
  const failed = events.some((e) => e.type === "TRANSACTION_FAILED");
  const approval = success?.id ? await readApproval(success.id).catch(() => null) : null;
  return {
    paid: Boolean(success),
    failed: !success && failed,
    transactionId: success?.id ?? null,
    approvalCode: approval?.approvalCode ?? null,
    rrn: approval?.rrn ?? null,
  };
}
