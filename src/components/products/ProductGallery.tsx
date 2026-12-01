import type { B2BProduct } from "@/types/content";
import { ProductImage } from "@/components/products/ProductImage";
export function ProductGallery({product}:{product:B2BProduct}) {
  if (product.gallery.length < 2) return null;
  return <section className="mx-auto max-w-[var(--container-wide)] px-[var(--page-gutter)] py-12" aria-label="Product detail images"><div className="grid grid-cols-2 gap-4">{product.gallery.slice(1).map((item,index)=><div className="relative aspect-square overflow-hidden bg-paper" key={`${item.src}-${index}`}><ProductImage src={item.src} alt={item.alt} fallbackSrc={item.fallbackSrc} fallbackAlt={item.fallbackAlt} fill sizes="(max-width: 767px) 48vw, 40vw" className="object-contain" /></div>)}</div></section>;
}
