import { createProduct, deleteProduct, getProductBySlug, getProducts, updateProduct } from "@/lib/db";
import { categories, categoryIcons, productTypes } from "@/lib/data";
import { parseProductInput } from "@/lib/productInput";

const unique = <T extends { slug: string }>(list: T[]) => [...new Map(list.map((i) => [i.slug, i])).values()];

// The lists the CRM product form offers; each site sends its own.
const options = () => ({
  categories: unique([{ slug: "unsorted", title: "לא מסווג" }, ...categories, ...categoryIcons]).map(
    ({ slug, title }) => ({ slug, title }),
  ),
  productTypes: productTypes.map(({ slug, title }) => ({ slug, title })),
});

export async function listProductsForCrm() {
  return { products: await getProducts(), options: options() };
}

export async function saveProductFromCrm(
  data: { mode?: string; product?: unknown } | undefined,
): Promise<{ status: number; error?: string }> {
  const input = parseProductInput(data?.product);
  if (!input || input.startingPrice <= 0) return { status: 400, error: "invalid product" };
  const exists = Boolean(await getProductBySlug(input.slug));
  if (data?.mode === "create") {
    if (exists) return { status: 409, error: "duplicate" };
    await createProduct(input);
  } else {
    if (!exists) return { status: 404, error: "not found" };
    await updateProduct(input.slug, input);
  }
  return { status: 200 };
}

export async function deleteProductFromCrm(slug: string): Promise<{ status: number; error?: string }> {
  if (!(await getProductBySlug(slug))) return { status: 404, error: "not found" };
  await deleteProduct(slug);
  return { status: 200 };
}
