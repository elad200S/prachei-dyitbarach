import { getProducts } from "@/lib/db";
import ShopContent from "./ShopContent";

export const metadata = {
  title: "חנות פרחים אונליין | זרים, עציצים ומתנות | פרחי ד' יתברך",
  description: "זרי פרחים, סידורים, עציצים, מארזי מתנה ובלונים מעוצבים. עיצוב אישי ומשלוח עד הבית בחולון והסביבה.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await getProducts();
  return <ShopContent products={products} />;
}
