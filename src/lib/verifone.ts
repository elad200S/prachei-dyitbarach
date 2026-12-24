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
        first_name: firstName || "-",
        last_name: rest.join(" ") || firstName || "-",
        address_1: input.customer.street,
        city: input.customer.city,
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

export interface CheckoutStatus {
  paid: boolean;
  failed: boolean;
  transactionId: string | null;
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
  return {
    paid: Boolean(success),
    failed: !success && failed,
    transactionId: success?.id ?? null,
  };
}
