/** The live address. On Vercel it is known without any setup. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const site = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
