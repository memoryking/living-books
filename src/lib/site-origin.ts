// Build-time public address for copied HTML and cross-origin Imweb embeds.
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://living-books-beta.vercel.app').replace(/\/$/, '');
export const EBOOK_ONLY = process.env.NEXT_PUBLIC_EBOOK_ONLY === 'true';
