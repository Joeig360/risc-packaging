"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type Props = ImageProps & { fallbackSrc?: string; fallbackAlt?: string };
export function ProductImage({fallbackSrc, fallbackAlt, src, alt, ...props}: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  const original = typeof src === "string" ? src : "";
  const fallback = Boolean(fallbackSrc && original && failed === original);
  return <Image {...props} src={fallback ? fallbackSrc! : src} alt={fallback ? fallbackAlt || alt : alt} onError={() => { if (fallbackSrc && !fallback) setFailed(original); }} />;
}
