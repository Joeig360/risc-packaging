import "server-only";
import { unstable_cache } from "next/cache";
import { b2bProducts, productCollections } from "@/content/catalog-products";
import { publicProductText } from "@/lib/public-product-policy";
import type { B2BProductImage } from "@/types/content";

const query = '{"products": *[_type == "product" && !(_id in path("drafts.**"))]{_id,"slug":slug.current,name,publicDescription,publicSpecifications,images[]{alt,isAiConcept,"url":asset->url}},"previewTest": *[_id == "sooyan-preview-product-test"][0]{_id,"slug":slug.current,name,publicDescription,publicSpecifications,images[]{alt,isAiConcept,"url":asset->url}},"categories": *[_type == "category" && !(_id in path("drafts.**"))]{_id,"slug":slug.current,name,description,sortOrder},"featured": *[_id == "homepage-featured-products"][0]{"ids":products[]._ref},"previewFeatured": *[_id == "sooyan-preview-featured-test"][0]{"ids":products[]._ref}}';
type Entry = Record<string, unknown>;
const record = (value: unknown): Entry => value && typeof value === "object" && !Array.isArray(value) ? value as Entry : {};
const clean = (value: unknown, max: number) => typeof value === "string" && value.trim() && value.length <= max ? publicProductText(value.trim()) : "";
function image(value: unknown): B2BProductImage | null {
  const item = record(value); const alt = clean(item.alt, 200);
  if (typeof item.url !== "string" || !alt || typeof item.isAiConcept !== "boolean") return null;
  try {
    const url = new URL(item.url);
    if (url.protocol !== "https:" || url.hostname !== "cdn.sanity.io" || url.port || url.username || url.password || url.search || url.hash || !/^\/images\/xth9bdt8\/production\/[a-f0-9]+-\d+x\d+\.(?:jpg|jpeg|png|webp|avif)$/.test(url.pathname)) return null;
    return {src: url.href, alt, status: item.isAiConcept ? "approved-concept" : "approved-sooyan"};
  } catch { return null; }
}
const fetchPublished = unstable_cache(async () => {
  const url = new URL("https://xth9bdt8.api.sanity.io/v2025-02-19/data/query/production");
  url.searchParams.set("query", query); url.searchParams.set("perspective", "published");
  const response = await fetch(url, {cache:"no-store", signal:AbortSignal.timeout(4000)});
  if (!response.ok) throw new Error("CMS catalog unavailable");
  return {data:record(record(await response.json()).result),checkedAt:Date.now()};
}, ["sooyan-published-catalog-v1"], {revalidate:300});

export async function getPublishedCatalog() {
  let data:Entry = {};
  try { const result = await fetchPublished(); if (Date.now() - result.checkedAt < 600_000) data = result.data; } catch { /* local baseline remains available */ }
  const docs = Array.isArray(data.products) ? data.products.map(record) : [];
  const products = b2bProducts.map((base) => {
    const test = record(data.previewTest);
    const previewDoc = process.env.SOOYAN_DEPLOY_PREVIEW === "true" && test._id === "sooyan-preview-product-test" && test.slug === base.slug ? test : undefined;
    const doc = previewDoc ?? docs.find((d) => d._id === `sooyan-product-${base.slug}` && d.slug === base.slug);
    if (!doc) return base;
    const images = Array.isArray(doc.images) ? doc.images.map(image).filter((x):x is B2BProductImage=>Boolean(x)).map(x => ({...x, fallbackSrc:base.heroImage.src, fallbackAlt:base.heroImage.alt})) : [];
    const specs = Array.isArray(doc.publicSpecifications) ? doc.publicSpecifications.map(record) : [];
    const format = clean(specs.find(x => x._key === "format")?.value, 100);
    const size = clean(specs.find(x => x._key === "size")?.value, 100);
    const originalDescription = clean(doc.publicDescription,2000);
    // Correct the known legacy template without changing published CMS records.
    const description = originalDescription === "A ampoule product direction for private label and custom packaging." ? "An ampoule product direction for private label and custom packaging." : originalDescription;
    return {...base,filterFormat:base.format,descriptionOverride:description && description!==base.shortDescription ? description : undefined,name:doc.name===base.name ? base.name : clean(doc.name,160)||base.name,shortDescription:description||base.shortDescription,format:format||base.format,size:size||base.size,heroImage:images[0]||base.heroImage,gallery:images.length?images:base.gallery};
  });
  const categoryDocs = Array.isArray(data.categories) ? data.categories.map(record) : [];
  const categories = productCollections.map((base,index) => {
    const doc = categoryDocs.find(d=>d._id===`sooyan-category-${base.slug}` && d.slug===base.slug);
    return {...base,name:clean(doc?.name,100)||base.name,description:clean(doc?.description,600)||base.description,sortOrder:typeof doc?.sortOrder==="number"&&Number.isFinite(doc.sortOrder)?doc.sortOrder:index};
  }).sort((a,b)=>a.sortOrder-b.sortOrder);
  const previewFeatured = record(data.previewFeatured).ids;
  const ids = process.env.SOOYAN_DEPLOY_PREVIEW === "true" && Array.isArray(previewFeatured) ? previewFeatured : record(data.featured).ids;
  const featuredSlugs = Array.isArray(ids) ? ids.filter((id):id is string=>typeof id==="string" && id.startsWith("sooyan-product-")).map(id=>id.slice("sooyan-product-".length)).filter(slug=>products.some(p=>p.slug===slug)) : [];
  return {products,categories,featuredSlugs:[...new Set(featuredSlugs)].slice(0,5)};
}
