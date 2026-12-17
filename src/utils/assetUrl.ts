/**
 * Resolves a file inside `public/` using Vite's configured `BASE_URL`
 * so static deployments work both at root (`/`) and GitHub Pages subpaths (`./`).
 */
export function assetUrl(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  if (base.endsWith('/')) {
    return `${base}${cleanPath}`;
  }
  return `${base}/${cleanPath}`;
}
