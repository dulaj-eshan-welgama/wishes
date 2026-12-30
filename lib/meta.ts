import type { Metadata } from 'next';
import { publicUrl, siteUrl } from './site';

// The tab icon has thicker lines than the logo so that it stays clear at 16 pixels. The PNG is for phone home screens.
export const icons = { icon: '/images/wishes-icon.svg', apple: '/images/wishes-icon-180.png' };

// Vercel gives its own address while building, so the picture works there without any setting.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const address = siteUrl || (vercel ? 'https://' + vercel : '');

// What a chat shows with the link. The picture needs the full address of the site.
export const cardMeta = (title: string, picture: string): Metadata => {
  const description = 'Open the link to see it.';
  return { title, description, ...(address && { metadataBase: new URL(address), openGraph: { title, description, images: picture } }) };
};

// The same for the pages where people make a wish, for links shared on Facebook, LinkedIn and WhatsApp.
export const shareMeta = (title: string, description: string, picture = '/images/share.jpg'): Metadata => (address ? {
  metadataBase: new URL(address),
  openGraph: { title, description, siteName: 'Wishes', images: { url: picture, width: 1200, height: 630 } },
  twitter: { card: 'summary_large_image' }
} : {});
// Tells Google which address of a page is the main one, since the site also opens at its vercel.app address.
export const mainAddress = (path: string): Metadata => ({ alternates: { canonical: publicUrl + path } });
export const pictureFor = (occasion: string) => `/images/share-${occasion === 'new-year' ? 'make-new-year' : occasion}.jpg`;
