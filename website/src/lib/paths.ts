/**
 * Prefix an internal route with Astro's configured `BASE_URL` (`/` locally or `/lucent-nsh/` on GitHub Pages).
 */
export function withBase(path: string): string {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
  const clean = path.replace(/^\/+/, "");
  if (!clean) return base ? `${base}/` : "/";
  return `${base}/${clean}`;
}
