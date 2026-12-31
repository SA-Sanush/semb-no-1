/**
 * Prefixes public asset paths with Vite's BASE_URL so subpath hosting (e.g. GitHub Pages)
 * resolves /frames/... and /og-image.png without broken absolute URLs.
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanRel}`;
}
