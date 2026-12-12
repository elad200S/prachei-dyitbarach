import type { MetadataRoute } from "next";
import { categories, events, productTypes } from "@/lib/data";
import { getProducts } from "@/lib/db";
import { articles } from "@/lib/articles";
import { cities } from "@/lib/cities";
import { SITE_URL } from "@/lib/contact";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const staticPaths = [
    "",
    "shop",
    "about",
    "contact",
    "delivery",
    "best-sellers",
    "shop/wedding",
    "blog",
  ];

  const staticRoutes = staticPaths.map((path) => ({
    url: path ? `${SITE_URL}/${path}` : SITE_URL,
  }));

  const cityRoutes = cities.map((c) => ({
    url: `${SITE_URL}/flowers/${c.slug}`,
  }));

  const articleRoutes = articles.map((a) => ({
    url: `${SITE_URL}/blog/${a.slug}`,
    lastModified: new Date(a.date),
  }));

  const typeRoutes = productTypes.map((t) => ({
    url: `${SITE_URL}/shop/${t.slug}`,
  }));

  const productRoutes = products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${SITE_URL}/category/${c.slug}`,
  }));

  const eventRoutes = events.map((e) => ({
    url: `${SITE_URL}/event/${e.slug}`,
  }));

  return [...staticRoutes, ...articleRoutes, ...cityRoutes, ...typeRoutes, ...productRoutes, ...categoryRoutes, ...eventRoutes];
}
