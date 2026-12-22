/** The site's address: the production domain on Vercel, the local server otherwise. */
export function siteUrl(): string {
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return domain ? `https://${domain}` : "http://localhost:3000";
}
