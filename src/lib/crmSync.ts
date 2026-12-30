import type { CartSession, Order, OrderItem } from "./db";

// Pushes this shop's orders and carts to the HEY Digital CRM.
// CRM_SYNC_URL + CRM_SITE_KEY come from the site's page in the CRM. The key
// identifies this one site, so data can only ever land on its own CRM card.
// Failures are logged and swallowed: a CRM outage must never break an order.

export function crmConfigured(): boolean {
  return Boolean(process.env.CRM_SYNC_URL && process.env.CRM_SITE_KEY);
}

interface CrmOrder {
  external_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  city: string;
  total: number;
  fulfilled: boolean;
  items: OrderItem[];
  details: Record<string, unknown>;
  ordered_at: string;
}

interface CrmCart {
  external_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  city: string | null;
  subtotal: number;
  completed: boolean;
  items: OrderItem[];
  updated_at: string;
}

export function orderToCrm(o: Order): CrmOrder {
  return {
    external_id: String(o.id),
    customer_name: o.sender_name,
    customer_phone: o.sender_phone,
    customer_email: o.sender_email,
    city: o.city,
    total: o.total,
    fulfilled: o.fulfilled,
    items: o.items,
    details: {
      recipient_name: o.recipient_name,
      recipient_phone: o.recipient_phone,
      street: o.street,
      floor: o.floor,
      delivery_date: o.delivery_date,
      delivery_time: o.delivery_time,
      rush_delivery: o.rush_delivery,
      card_message: o.card_message,
      payment_method: o.payment_method,
      payment_status: o.payment_status,
      delivery_cost: o.delivery_cost,
      approval_code: o.approval_code,
      rrn: o.rrn,
      transaction_id: o.verifone_transaction_id,
    },
    ordered_at: new Date(o.created_at).toISOString(),
  };
}

export function cartToCrm(c: CartSession): CrmCart {
  return {
    external_id: c.id,
    customer_name: c.sender_name,
    customer_phone: c.sender_phone,
    customer_email: c.sender_email,
    city: c.city,
    subtotal: c.subtotal,
    completed: c.completed,
    items: c.items,
    updated_at: new Date(c.updated_at).toISOString(),
  };
}

export async function pushToCrm(data: { orders?: CrmOrder[]; carts?: CrmCart[]; deleted_orders?: string[] }): Promise<boolean> {
  if (!crmConfigured()) return false;
  try {
    const res = await fetch(process.env.CRM_SYNC_URL as string, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Site-Key": process.env.CRM_SITE_KEY as string },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("CRM sync rejected", res.status);
    return res.ok;
  } catch (error) {
    console.error("CRM sync failed", error);
    return false;
  }
}
