import { ProductCollectionPage } from "@/components/products/ProductCollectionPage";
import { getCatalogCollectionProducts } from "@/content/catalog-products";
import { getPublishedCatalog } from "@/lib/sanity-products";
import { connection } from "next/server";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Hair & Scalp Products for Private Label | SOOYAN",
  description: "Explore currently available scalp-care product directions for private label and coordinated packaging development.",
  path: "/products/hair-scalp",
});

export default async function ProductsHairScalpPage() {
  await connection();
  const {products, categories} = await getPublishedCatalog();
  const allowed = new Set(getCatalogCollectionProducts("hair-scalp").map(p => p.slug));
  const category = categories.find(c => c.slug === "hair-scalp");
  return <ProductCollectionPage
    eyebrow="HAIR & SCALP PRODUCTS"
    title={category?.name && category.name !== "Hair & Scalp" ? category.name : "Scalp-care product directions for a considered hair program."}
    description={category?.description && category.description !== "Scalp sprays, serums, shampoo and conditioner." ? category.description : "Explore currently approved scalp spray and serum directions for private label, packaging customization and coordinated project development."}
    products={products.filter(p => allowed.has(p.slug))}
  />;
}
