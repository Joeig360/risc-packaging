import { HomepageV3 } from "@/components/home/v3/HomepageV3";
import { createMetadata } from "@/lib/seo";
import { getHomeHero } from "@/lib/sanity-home-hero";
import { getPublishedCatalog } from "@/lib/sanity-products";
import { connection } from "next/server";

export const metadata = createMetadata({
  title: "Skincare Product Development & Custom Packaging | SOOYAN",
  description: "Explore SOOYAN skincare and beauty products, private label, custom packaging, product development and project coordination.",
});

export default async function Home() {
  await connection();
  const [hero, catalog] = await Promise.all([getHomeHero(), getPublishedCatalog()]);
  return <HomepageV3 hero={hero} catalog={catalog} />;
}
