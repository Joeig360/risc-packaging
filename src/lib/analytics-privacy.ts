const categories = ["/products", "/skincare-products", "/packaging-systems", "/components", "/solutions", "/start-a-project"] as const;

// Only fixed paths may reach our analytics calls; never forward a query, fragment or arbitrary path.
export function analyticsPath(path: string): string {
  if (path === "/") return "/";
  return categories.find((route) => path === route || path.startsWith(`${route}/`) || path.startsWith(`${route}?`) || path.startsWith(`${route}#`)) ?? "/";
}

export function analyticsLocation(origin: string, path: string): string {
  return `${origin}${analyticsPath(path)}`;
}
