import { addOns, deliveryZones, RUSH_DELIVERY_COST } from "@/lib/data";
import { COUPON_CODE, COUPON_PERCENT } from "@/lib/coupon";
import { getProductBySlug, type OrderItem } from "@/lib/db";

export interface PricedOrder {
  items: OrderItem[];
  deliveryCost: number;
  discount: number;
  total: number;
}

// Recomputes an order's price from the catalog instead of trusting the
// browser. Used for card payments, where the amount is actually charged.
export async function priceOrder(input: {
  items: OrderItem[];
  city: string;
  rushDelivery: boolean;
  couponCode?: string | null;
}): Promise<PricedOrder | { error: string }> {
  const zone = deliveryZones.find((z) => z.city === input.city);
  if (!zone) return { error: "עיר משלוח לא תקינה" };

  const items: OrderItem[] = [];
  let subtotal = 0;

  for (const item of input.items) {
    const quantity = Number(item.quantity);
    if (!item.slug || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return { error: "פריט לא תקין בהזמנה" };
    }
    const product = await getProductBySlug(item.slug);
    const size = product?.sizes.find((s) => s.label === item.sizeLabel);
    if (!product || !size) return { error: "מוצר לא נמצא, נסו לרענן את העמוד" };

    const pricedAddOns: { label: string; price: number }[] = [];
    for (const a of item.addOns ?? []) {
      const known = addOns.find((k) => k.label === a.label);
      if (!known) return { error: "תוספת לא תקינה" };
      pricedAddOns.push({ label: known.label, price: known.price });
    }

    subtotal +=
      (size.price + pricedAddOns.reduce((s, a) => s + a.price, 0)) * quantity;
    items.push({
      ...item,
      quantity,
      basePrice: size.price,
      addOns: pricedAddOns,
    });
  }

  const couponOk = input.couponCode?.trim().toUpperCase() === COUPON_CODE;
  const discount = couponOk ? Math.round((subtotal * COUPON_PERCENT) / 100) : 0;
  const deliveryCost = zone.cost;
  const total = subtotal - discount + deliveryCost + (input.rushDelivery ? RUSH_DELIVERY_COST : 0);

  return { items, deliveryCost, discount, total };
}
