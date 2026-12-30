import { neon } from "@neondatabase/serverless";
import type { Product, SizeOption } from "./types";
import { SEED_BATCH_KEY, seedBatch } from "./seedProducts";

export interface OrderItem {
  slug?: string;
  title: string;
  image: string;
  sizeLabel: string;
  quantity: number;
  basePrice: number;
  addOns: { label: string; price: number }[];
  cardMessage?: string | null;
}

export interface Order {
  id: number;
  created_at: string;
  sender_name: string;
  sender_phone: string;
  sender_email: string;
  recipient_name: string;
  recipient_phone: string;
  city: string;
  street: string;
  floor: string | null;
  delivery_date: string;
  delivery_time: string | null;
  rush_delivery: boolean;
  card_message: string | null;
  payment_method: string;
  items: OrderItem[];
  delivery_cost: number;
  total: number;
  fulfilled: boolean;
  // "none" for orders paid outside the site (Bit / WhatsApp); "awaiting" and
  // "paid" for card orders going through Verifone.
  payment_status: string;
  verifone_checkout_id: string | null;
  verifone_transaction_id: string | null;
  approval_code: string | null;
  rrn: string | null;
  cart_session_id: string | null;
}

export interface CartSession {
  id: string;
  created_at: string;
  updated_at: string;
  sender_name: string | null;
  sender_phone: string | null;
  sender_email: string | null;
  city: string | null;
  items: OrderItem[];
  subtotal: number;
  completed: boolean;
}

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(process.env.DATABASE_URL);
}

let schemaReady: Promise<void> | null = null;

async function ensureSchema() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      sender_name TEXT NOT NULL,
      sender_phone TEXT NOT NULL,
      sender_email TEXT NOT NULL DEFAULT '',
      recipient_name TEXT NOT NULL,
      recipient_phone TEXT NOT NULL,
      city TEXT NOT NULL,
      street TEXT NOT NULL,
      floor TEXT,
      delivery_date DATE NOT NULL,
      delivery_time TEXT,
      rush_delivery BOOLEAN NOT NULL DEFAULT false,
      card_message TEXT,
      payment_method TEXT NOT NULL,
      items JSONB NOT NULL,
      delivery_cost INTEGER NOT NULL,
      total INTEGER NOT NULL,
      fulfilled BOOLEAN NOT NULL DEFAULT false
    )
  `;
  // Table may already exist from before these columns were added.
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS sender_email TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_time TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'none'`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS verifone_checkout_id TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS verifone_transaction_id TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS approval_code TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS rrn TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS cart_session_id TEXT`;

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      long_description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'unsorted',
      product_type TEXT NOT NULL,
      images JSONB NOT NULL DEFAULT '[]',
      starting_price INTEGER NOT NULL,
      starting_original_price INTEGER,
      sizes JSONB NOT NULL DEFAULT '[]',
      best_seller BOOLEAN NOT NULL DEFAULT false,
      email_theme_color TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  // First deploy after this table was introduced: seed it with the catalog that
  // used to live in src/lib/data.ts, so nothing changes on the live site.
  const [{ count }] = await sql`SELECT count(*)::int AS count FROM products`;
  if (count === 0) {
    const seed: Product[] = [
      {
        slug: "red-roses-cream-wrap",
        title: "זר ורדים אדומים בעטיפה בז'",
        description: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        longDescription: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        category: "unsorted",
        productType: "bouquet",
        images: ["/products/red-roses-cream-wrap.jpeg"],
        startingPrice: 189,
        startingOriginalPrice: 399,
        sizes: [{ size: "M", label: "רגיל", price: 189, originalPrice: 399, isDefault: true }],
        emailThemeColor: "#fdeae6",
      },
      {
        slug: "red-roses-black-wrap",
        title: "זר ורדים אדומים בעטיפה שחורה",
        description: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        longDescription: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        category: "unsorted",
        productType: "bouquet",
        images: ["/products/red-roses-black-wrap.jpeg"],
        startingPrice: 189,
        startingOriginalPrice: 399,
        sizes: [{ size: "M", label: "רגיל", price: 189, originalPrice: 399, isDefault: true }],
        emailThemeColor: "#f7e1e4",
      },
      {
        slug: "snake-plant-wine-giftset",
        title: "מארז מתנה - עציץ שרך ובקבוק יין",
        description: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        longDescription: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        category: "unsorted",
        productType: "giftset",
        images: ["/products/snake-plant-wine-giftset.jpeg"],
        startingPrice: 189,
        startingOriginalPrice: 399,
        sizes: [{ size: "M", label: "רגיל", price: 189, originalPrice: 399, isDefault: true }],
        emailThemeColor: "#f1ece2",
      },
      {
        slug: "croton-smiley-pot",
        title: "עציץ קרוטון באגרטל חייכן",
        description: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        longDescription: "פריט מהמלאי שלנו — תיאור מלא בקרוב",
        category: "unsorted",
        productType: "plant",
        images: ["/products/croton-smiley-pot.jpeg"],
        startingPrice: 189,
        startingOriginalPrice: 399,
        sizes: [{ size: "M", label: "רגיל", price: 189, originalPrice: 399, isDefault: true }],
        emailThemeColor: "#e9f2ea",
      },
    ];
    for (let i = 0; i < seed.length; i++) {
      const p = seed[i];
      await sql`
        INSERT INTO products (
          slug, title, description, long_description, category, product_type,
          images, starting_price, starting_original_price, sizes, email_theme_color, sort_order
        ) VALUES (
          ${p.slug}, ${p.title}, ${p.description}, ${p.longDescription}, ${p.category}, ${p.productType},
          ${JSON.stringify(p.images)}, ${p.startingPrice}, ${p.startingOriginalPrice ?? null},
          ${JSON.stringify(p.sizes)}, ${p.emailThemeColor ?? null}, ${i}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }
  }

  await sql`CREATE TABLE IF NOT EXISTS seed_flags (key TEXT PRIMARY KEY)`;
  const flagged = await sql`INSERT INTO seed_flags (key) VALUES (${SEED_BATCH_KEY}) ON CONFLICT DO NOTHING RETURNING key`;
  if (flagged.length > 0) {
    const [{ next }] = await sql`SELECT coalesce(max(sort_order) + 1, 0) AS next FROM products`;
    for (let i = 0; i < seedBatch.length; i++) {
      const p = seedBatch[i];
      const sizes = [{ size: "M", label: "רגיל", price: p.price, isDefault: true }];
      await sql`
        INSERT INTO products (
          slug, title, description, long_description, category, product_type,
          images, starting_price, starting_original_price, sizes, email_theme_color, sort_order
        ) VALUES (
          ${p.slug}, ${p.title}, ${"פריט מהמלאי שלנו — תיאור מלא בקרוב"}, ${"פריט מהמלאי שלנו — תיאור מלא בקרוב"},
          ${"unsorted"}, ${p.productType}, ${JSON.stringify(p.images)}, ${p.price}, ${null},
          ${JSON.stringify(sizes)}, ${null}, ${Number(next) + i}
        )
        ON CONFLICT (slug) DO NOTHING
      `;
    }
  }

  await sql`
    CREATE TABLE IF NOT EXISTS cart_sessions (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      sender_name TEXT,
      sender_phone TEXT,
      sender_email TEXT,
      city TEXT,
      items JSONB NOT NULL DEFAULT '[]',
      subtotal INTEGER NOT NULL DEFAULT 0,
      completed BOOLEAN NOT NULL DEFAULT false
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS page_views (
      id BIGSERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      path TEXT NOT NULL,
      referrer_host TEXT,
      device TEXT NOT NULL DEFAULT 'desktop',
      visitor_id TEXT NOT NULL
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS page_views_created_at_idx ON page_views (created_at)`;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT ''
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id SERIAL PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      source_path TEXT,
      handled BOOLEAN NOT NULL DEFAULT false
    )
  `;
  await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS campaign TEXT`;
  await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_source TEXT`;
  await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_medium TEXT`;
  await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_content TEXT`;
  await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_term TEXT`;
  await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS landing_page TEXT`;
}

function withSchema<T>(fn: () => Promise<T>): Promise<T> {
  if (!schemaReady) schemaReady = ensureSchema();
  return schemaReady.then(fn);
}

export interface NewOrder {
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  recipientName: string;
  recipientPhone: string;
  city: string;
  street: string;
  floor: string;
  deliveryDate: string;
  deliveryTime: string;
  rushDelivery: boolean;
  cardMessage?: string;
  paymentMethod: string;
  items: OrderItem[];
  deliveryCost: number;
  total: number;
  paymentStatus?: string;
  cartSessionId?: string;
}

export async function createOrder(order: NewOrder): Promise<Order> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO orders (
        sender_name, sender_phone, sender_email, recipient_name, recipient_phone,
        city, street, floor, delivery_date, delivery_time, rush_delivery, card_message,
        payment_method, items, delivery_cost, total, payment_status, cart_session_id
      ) VALUES (
        ${order.senderName}, ${order.senderPhone}, ${order.senderEmail}, ${order.recipientName}, ${order.recipientPhone},
        ${order.city}, ${order.street}, ${order.floor || null}, ${order.deliveryDate}, ${order.deliveryTime || null}, ${order.rushDelivery}, ${order.cardMessage || null},
        ${order.paymentMethod}, ${JSON.stringify(order.items)}, ${order.deliveryCost}, ${order.total},
        ${order.paymentStatus ?? "none"}, ${order.cartSessionId || null}
      )
      RETURNING *
    `;
    return rows[0] as Order;
  });
}

export async function setOrderCheckoutId(id: number, checkoutId: string): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE orders SET verifone_checkout_id = ${checkoutId} WHERE id = ${id}`;
  });
}

// Moves an order from "awaiting" (or a declined "failed" one that was retried) to "paid". Returns the order only for the
// call that made the change, so confirmation emails go out exactly once even
// if the customer reloads the return page.
export async function markOrderPaid(
  id: number,
  transactionId: string | null,
  approvalCode: string | null = null,
  rrn: string | null = null
): Promise<Order | null> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`
      UPDATE orders
      SET payment_status = 'paid',
          payment_method = 'כרטיס אשראי · שולם',
          verifone_transaction_id = ${transactionId},
          approval_code = ${approvalCode},
          rrn = ${rrn}
      WHERE id = ${id} AND payment_status IN ('awaiting', 'failed')
      RETURNING *
    `;
    return (rows[0] as Order) ?? null;
  });
}

export async function setOrderApproval(id: number, approvalCode: string | null, rrn: string | null): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE orders SET approval_code = ${approvalCode}, rrn = ${rrn} WHERE id = ${id}`;
  });
}

export async function markOrderPaymentFailed(id: number): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`
      UPDATE orders
      SET payment_status = 'failed', payment_method = 'כרטיס אשראי · התשלום נכשל'
      WHERE id = ${id} AND payment_status = 'awaiting'
    `;
  });
}

export async function listOrders(): Promise<Order[]> {
  return withSchema(async () => {
    const sql = getSql();
    // Includes card orders still waiting for payment: they show as "ממתין".
    const rows = await sql`
      SELECT * FROM orders
      ORDER BY created_at DESC
    `;
    return rows as Order[];
  });
}

export async function getOrder(id: number): Promise<Order | null> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM orders WHERE id = ${id}`;
    return (rows[0] as Order) ?? null;
  });
}

export async function setOrderFulfilled(id: number, fulfilled: boolean): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE orders SET fulfilled = ${fulfilled} WHERE id = ${id}`;
  });
}

export async function deleteOrder(id: number): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`DELETE FROM orders WHERE id = ${id}`;
  });
}

export async function getOrdersByIds(ids: number[]): Promise<Order[]> {
  if (ids.length === 0) return [];
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM orders WHERE id = ANY(${ids})`;
    return rows as Order[];
  });
}

export async function setOrdersFulfilled(ids: number[], fulfilled: boolean): Promise<void> {
  if (ids.length === 0) return;
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE orders SET fulfilled = ${fulfilled} WHERE id = ANY(${ids})`;
  });
}

export async function deleteOrders(ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  return withSchema(async () => {
    const sql = getSql();
    await sql`DELETE FROM orders WHERE id = ANY(${ids})`;
  });
}

export async function deleteProducts(slugs: string[]): Promise<void> {
  if (slugs.length === 0) return;
  return withSchema(async () => {
    const sql = getSql();
    await sql`DELETE FROM products WHERE slug = ANY(${slugs})`;
  });
}

export interface CartSessionUpdate {
  id: string;
  senderName?: string;
  senderPhone?: string;
  senderEmail?: string;
  city?: string;
  items: OrderItem[];
  subtotal: number;
}

export async function upsertCartSession(update: CartSessionUpdate): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`
      INSERT INTO cart_sessions (id, sender_name, sender_phone, sender_email, city, items, subtotal, updated_at)
      VALUES (
        ${update.id}, ${update.senderName || null}, ${update.senderPhone || null},
        ${update.senderEmail || null}, ${update.city || null}, ${JSON.stringify(update.items)},
        ${update.subtotal}, now()
      )
      ON CONFLICT (id) DO UPDATE SET
        sender_name = EXCLUDED.sender_name,
        sender_phone = EXCLUDED.sender_phone,
        sender_email = EXCLUDED.sender_email,
        city = EXCLUDED.city,
        items = EXCLUDED.items,
        subtotal = EXCLUDED.subtotal,
        updated_at = now()
      WHERE cart_sessions.completed = false
    `;
  });
}

export async function markCartSessionCompleted(id: string): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE cart_sessions SET completed = true WHERE id = ${id}`;
  });
}

export async function setCartSessionCompleted(id: string, completed: boolean): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE cart_sessions SET completed = ${completed} WHERE id = ${id}`;
  });
}

export async function listAllCartSessions(): Promise<CartSession[]> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`
      SELECT * FROM cart_sessions
      WHERE jsonb_array_length(items) > 0
      ORDER BY updated_at DESC
    `;
    return rows as CartSession[];
  });
}

// Carts with at least one way to reach the customer, not yet converted into an
// order, updated within the last two weeks (older ones aren't worth a callback).
export async function listAbandonedCarts(): Promise<CartSession[]> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`
      SELECT * FROM cart_sessions
      WHERE completed = false
        AND jsonb_array_length(items) > 0
        AND (coalesce(sender_phone, '') <> '' OR coalesce(sender_email, '') <> '')
        AND updated_at > now() - interval '14 days'
      ORDER BY updated_at DESC
    `;
    return rows as CartSession[];
  });
}

// Every saved cart from the last 30 days (completed and still pending), newest first.
export async function listCartSessions(): Promise<CartSession[]> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`
      SELECT * FROM cart_sessions
      WHERE jsonb_array_length(items) > 0
        AND updated_at > now() - interval '30 days'
      ORDER BY updated_at DESC
    `;
    return rows as CartSession[];
  });
}

export async function getCartSession(id: string): Promise<CartSession | null> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM cart_sessions WHERE id = ${id}`;
    return (rows[0] as CartSession) ?? null;
  });
}

// Row shape uses snake_case columns; the rest of the app works with the
// camelCase Product type from lib/types.ts.
function mapProductRow(row: {
  slug: string;
  title: string;
  description: string;
  long_description: string;
  category: string;
  product_type: string;
  images: string[];
  starting_price: number;
  starting_original_price: number | null;
  sizes: SizeOption[];
  best_seller: boolean;
  email_theme_color: string | null;
}): Product {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    longDescription: row.long_description,
    category: row.category,
    productType: row.product_type as Product["productType"],
    images: row.images,
    startingPrice: row.starting_price,
    startingOriginalPrice: row.starting_original_price ?? undefined,
    sizes: row.sizes,
    bestSeller: row.best_seller,
    emailThemeColor: row.email_theme_color ?? undefined,
  };
}

export async function getProducts(): Promise<Product[]> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM products ORDER BY sort_order ASC, created_at ASC`;
    return (rows as Parameters<typeof mapProductRow>[0][]).map(mapProductRow);
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM products WHERE slug = ${slug}`;
    return rows[0] ? mapProductRow(rows[0] as Parameters<typeof mapProductRow>[0]) : null;
  });
}

export type ProductInput = Omit<Product, "sizes" | "bestSeller"> & {
  originalPrice?: number;
  bestSeller?: boolean;
};

function sizesFromInput(input: ProductInput): SizeOption[] {
  return [
    {
      size: "M",
      label: "רגיל",
      price: input.startingPrice,
      originalPrice: input.originalPrice,
      isDefault: true,
    },
  ];
}

export async function createProduct(input: ProductInput): Promise<Product> {
  return withSchema(async () => {
    const sql = getSql();
    const [{ next }] = await sql`SELECT coalesce(max(sort_order) + 1, 0) AS next FROM products`;
    const rows = await sql`
      INSERT INTO products (
        slug, title, description, long_description, category, product_type,
        images, starting_price, starting_original_price, sizes, best_seller, email_theme_color, sort_order
      ) VALUES (
        ${input.slug}, ${input.title}, ${input.description}, ${input.longDescription},
        ${input.category}, ${input.productType}, ${JSON.stringify(input.images)},
        ${input.startingPrice}, ${input.originalPrice ?? null}, ${JSON.stringify(sizesFromInput(input))},
        ${input.bestSeller ?? false}, ${input.emailThemeColor ?? null}, ${next}
      )
      RETURNING *
    `;
    return mapProductRow(rows[0] as Parameters<typeof mapProductRow>[0]);
  });
}

export async function updateProduct(slug: string, input: ProductInput): Promise<Product> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`
      UPDATE products SET
        title = ${input.title},
        description = ${input.description},
        long_description = ${input.longDescription},
        category = ${input.category},
        product_type = ${input.productType},
        images = ${JSON.stringify(input.images)},
        starting_price = ${input.startingPrice},
        starting_original_price = ${input.originalPrice ?? null},
        sizes = ${JSON.stringify(sizesFromInput(input))},
        best_seller = ${input.bestSeller ?? false},
        email_theme_color = ${input.emailThemeColor ?? null}
      WHERE slug = ${slug}
      RETURNING *
    `;
    return mapProductRow(rows[0] as Parameters<typeof mapProductRow>[0]);
  });
}

export async function deleteProduct(slug: string): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`DELETE FROM products WHERE slug = ${slug}`;
  });
}

export interface PageViewInput {
  path: string;
  referrerHost: string | null;
  device: "mobile" | "desktop";
  visitorId: string;
}

export async function recordPageView(view: PageViewInput): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`
      INSERT INTO page_views (path, referrer_host, device, visitor_id)
      VALUES (${view.path}, ${view.referrerHost}, ${view.device}, ${view.visitorId})
    `;
  });
}

export interface TrafficStats {
  today: { views: number; visitors: number };
  week: { views: number; visitors: number };
  month: { views: number; visitors: number };
  daily: { day: string; views: number; visitors: number }[];
  topPages: { path: string; views: number }[];
  referrers: { host: string; views: number }[];
  devices: { device: string; views: number }[];
}

// Day boundaries follow Israel time so "today" matches the owner's clock.
const TZ = "Asia/Jerusalem";

export async function getTrafficStats(): Promise<TrafficStats> {
  return withSchema(async () => {
    const sql = getSql();

    const [totals] = await sql`
      SELECT
        count(*) FILTER (WHERE (created_at AT TIME ZONE ${TZ})::date = (now() AT TIME ZONE ${TZ})::date)::int AS today_views,
        count(DISTINCT visitor_id) FILTER (WHERE (created_at AT TIME ZONE ${TZ})::date = (now() AT TIME ZONE ${TZ})::date)::int AS today_visitors,
        count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS week_views,
        count(DISTINCT visitor_id) FILTER (WHERE created_at > now() - interval '7 days')::int AS week_visitors,
        count(*)::int AS month_views,
        count(DISTINCT visitor_id)::int AS month_visitors
      FROM page_views
      WHERE created_at > now() - interval '30 days'
    `;

    const daily = await sql`
      SELECT to_char((created_at AT TIME ZONE ${TZ})::date, 'YYYY-MM-DD') AS day,
             count(*)::int AS views,
             count(DISTINCT visitor_id)::int AS visitors
      FROM page_views
      WHERE created_at > now() - interval '14 days'
      GROUP BY 1
      ORDER BY 1 DESC
    `;

    const topPages = await sql`
      SELECT path, count(*)::int AS views
      FROM page_views
      WHERE created_at > now() - interval '30 days'
      GROUP BY path ORDER BY views DESC LIMIT 10
    `;

    const referrers = await sql`
      SELECT coalesce(referrer_host, 'ישיר') AS host, count(*)::int AS views
      FROM page_views
      WHERE created_at > now() - interval '30 days'
      GROUP BY 1 ORDER BY views DESC LIMIT 8
    `;

    const devices = await sql`
      SELECT device, count(*)::int AS views
      FROM page_views
      WHERE created_at > now() - interval '30 days'
      GROUP BY device ORDER BY views DESC
    `;

    return {
      today: { views: totals.today_views, visitors: totals.today_visitors },
      week: { views: totals.week_views, visitors: totals.week_visitors },
      month: { views: totals.month_views, visitors: totals.month_visitors },
      daily: daily as TrafficStats["daily"],
      topPages: topPages as TrafficStats["topPages"],
      referrers: referrers as TrafficStats["referrers"],
      devices: devices as TrafficStats["devices"],
    };
  });
}

export interface AdminUser {
  id: number;
  email: string;
  role: "admin" | "owner";
  created_at: string;
}

export async function getAdminUserByEmail(
  email: string,
): Promise<(AdminUser & { password_hash: string }) | null> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM admin_users WHERE email = ${email.trim().toLowerCase()}`;
    return (rows[0] as AdminUser & { password_hash: string }) ?? null;
  });
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT id, email, role, created_at FROM admin_users ORDER BY created_at`;
    return rows as AdminUser[];
  });
}

export async function createAdminUser(
  email: string,
  passwordHash: string,
  role: "admin" | "owner",
): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`
      INSERT INTO admin_users (email, password_hash, role)
      VALUES (${email.trim().toLowerCase()}, ${passwordHash}, ${role})
    `;
  });
}

export async function deleteAdminUser(id: number): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`DELETE FROM admin_users WHERE id = ${id}`;
  });
}

export interface SiteSettings {
  business_name: string;
  logo_url: string;
  contact_phone: string;
  contact_email: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  favicon_url: string;
}

const SETTING_KEYS: (keyof SiteSettings)[] = [
  "business_name",
  "logo_url",
  "contact_phone",
  "contact_email",
  "seo_title",
  "seo_description",
  "seo_keywords",
  "favicon_url",
];

export async function getSiteSettings(): Promise<SiteSettings> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT key, value FROM site_settings`;
    const settings: SiteSettings = {
      business_name: "",
      logo_url: "",
      contact_phone: "",
      contact_email: "",
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
      favicon_url: "",
    };
    for (const row of rows as { key: string; value: string }[]) {
      if ((SETTING_KEYS as string[]).includes(row.key)) {
        settings[row.key as keyof SiteSettings] = row.value;
      }
    }
    return settings;
  });
}

export async function saveSiteSettings(update: Partial<SiteSettings>): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    for (const key of SETTING_KEYS) {
      const value = update[key];
      if (typeof value !== "string") continue;
      await sql`
        INSERT INTO site_settings (key, value) VALUES (${key}, ${value})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
      `;
    }
  });
}

export interface Lead {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  source_path: string | null;
  handled: boolean;
  campaign?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
  landing_page?: string | null;
}

export interface NewLead {
  name: string;
  phone: string;
  email: string;
  message: string;
  sourcePath: string | null;
  campaign?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  landingPage?: string | null;
}

// Returns false when the same contact already sent several messages very recently.
export async function createLead(lead: NewLead): Promise<boolean> {
  return withSchema(async () => {
    const sql = getSql();
    const [{ count }] = await sql`
      SELECT count(*)::int AS count FROM leads
      WHERE created_at > now() - interval '10 minutes'
        AND ((${lead.phone} <> '' AND phone = ${lead.phone}) OR (${lead.email} <> '' AND email = ${lead.email}))
    `;
    if (count >= 3) return false;
    await sql`
      INSERT INTO leads (name, phone, email, message, source_path, campaign, utm_source, utm_medium, utm_content, utm_term, landing_page)
      VALUES (${lead.name}, ${lead.phone}, ${lead.email}, ${lead.message}, ${lead.sourcePath},
              ${lead.campaign ?? null}, ${lead.utmSource ?? null}, ${lead.utmMedium ?? null},
              ${lead.utmContent ?? null}, ${lead.utmTerm ?? null}, ${lead.landingPage ?? null})
    `;
    return true;
  });
}

export async function listLeads(): Promise<Lead[]> {
  return withSchema(async () => {
    const sql = getSql();
    const rows = await sql`SELECT * FROM leads ORDER BY created_at DESC LIMIT 500`;
    return rows as Lead[];
  });
}

export async function setLeadHandled(id: number, handled: boolean): Promise<void> {
  return withSchema(async () => {
    const sql = getSql();
    await sql`UPDATE leads SET handled = ${handled} WHERE id = ${id}`;
  });
}
