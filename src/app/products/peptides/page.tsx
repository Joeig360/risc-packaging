import { ProductCatalog } from "@/components/products/ProductCatalog";
import { getCatalogCollectionProducts } from "@/content/catalog-products";
import { getPublishedCatalog } from "@/lib/sanity-products";
import { connection } from "next/server";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({ title: "Peptide Skincare Products | SOOYAN", description: "Explore peptide-led product formats for private label, packaging customization and coordinated skincare project development.", path: "/products/peptides" });

export default async function ProductsPeptidesPage() {
  await connection();
  const catalog = await getPublishedCatalog();
  const category = catalog.categories.find(c => c.slug === "peptides");
  const allowed = new Set(getCatalogCollectionProducts("peptides").map(p => p.slug));
  const products = catalog.products.filter(p => allowed.has(p.slug));
  return <><section className="bg-graphite py-14 text-paper"><div className="mx-auto max-w-[var(--container-wide)] px-[var(--page-gutter)]"><p className="text-xs tracking-[.16em] text-silver">PEPTIDE PRODUCTS</p><h1 className="mt-4 max-w-3xl font-display text-5xl leading-[.95] md:text-6xl">{category?.name && category.name !== "Peptides" ? category.name : "Peptide product formats for a more focused collection brief."}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-[#d9d7ce]">{category?.description && category.description !== "GHK-Cu, PDRN, SNAP-8, SYN-AKE and peptide-led formulations." ? category.description : "Explore copper peptide, PDRN and advanced peptide directions across serum, ampoule, cream, eye and scalp-care formats."}</p></div></section><ProductCatalog products={products} /></>;
}
