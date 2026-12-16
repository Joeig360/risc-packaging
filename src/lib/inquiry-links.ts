import type { InquiryType } from "@/lib/inquiry";

type InquiryContext = {
  inquiryType: InquiryType;
  productName?: string;
  productCode?: string;
  productSlug?: string;
  componentSlug?: string;
  sourceUrl?: string;
};

export function inquiryHref({ inquiryType, productSlug, componentSlug, sourceUrl }: InquiryContext) {
  const query = new URLSearchParams({ inquiryType });
  if (productSlug) query.set("product", productSlug);
  if (componentSlug) query.set("component", componentSlug);
  const source = sourceUrl === "/" ? "/" : ["/products", "/skincare-products", "/packaging-systems", "/components", "/solutions"].find((path) => sourceUrl === path || sourceUrl?.startsWith(`${path}/`) || sourceUrl?.startsWith(`${path}#`));
  if (source) query.set("source", source);
  return `/start-a-project?${query.toString()}`;
}
