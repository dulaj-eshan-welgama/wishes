import type { MetadataRoute } from 'next';
import { publicUrl } from '@/lib/site';

export const dynamic = 'force-static';

// Sent wishes and invitations say "noindex" on their own pages. Do not block them here: Google has to open a page to read that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: publicUrl + '/sitemap.xml' };
}
