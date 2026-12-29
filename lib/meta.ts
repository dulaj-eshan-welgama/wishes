import type { Metadata } from 'next';
import { siteUrl } from './site';

// Vercel gives its own address while building, so the picture works there without any setting.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const address = siteUrl || (vercel ? 'https://' + vercel : '');

// What a chat shows with the link. The picture needs the full address of the site.
export const cardMeta = (title: string, picture: string): Metadata => {
  const description = 'Open the link to see it.';
  return { title, description, ...(address && { metadataBase: new URL(address), openGraph: { title, description, images: picture } }) };
};
