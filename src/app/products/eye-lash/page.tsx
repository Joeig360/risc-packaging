import { ProductCollectionPage } from "@/components/products/ProductCollectionPage";
import { getCatalogCollectionProducts } from "@/content/catalog-products";
import { getPublishedCatalog } from "@/lib/sanity-products";
import { connection } from "next/server";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Eye & Lash Products for Private Label | SOOYAN",
  description: "Explore currently available eye and lash-care product directions for private label and coordinated packaging development.",
  path: "/products/eye-lash",
});

export default async function ProductsEyeLashPage() {
  await connection();
  const {products, categories} = await getPublishedCatalog();
  const allowed = new Set(getCatalogCollectionProducts("eye-lash").map(p => p.slug));
  const category = categories.find(c => c.slug === "eye-lash");
  return <ProductCollectionPage
    eyebrow="EYE & LASH PRODUCTS"
    title={category?.name && category.name !== "Eye & Lash" ? category.name : "Targeted product directions for eye and lash care."}
    description={category?.description && category.description !== "Eye serums, oils, masks and lash care." ? category.description : "Explore currently approved eye-serum and lash-care directions for private label, packaging customization and coordinated project development."}
    products={products.filter(p => allowed.has(p.slug))}
  />;
}
