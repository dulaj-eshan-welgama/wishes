import type { MetadataRoute } from 'next';
import { menuLinks } from '@/lib/nav';
import { ends } from '@/lib/new-year';
import { publicUrl } from '@/lib/site';

export const dynamic = 'force-static';

// The pages Google should list. What lib/paused.ts leaves out is not here, and New Year is gone from the first build after it ends.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = menuLinks.filter(l => !l.season || Date.now() < ends()).map(l => l.href);
  return ['/', ...pages, ...pages.filter(p => p.startsWith('/wishes/')).map(p => p.replace('/wishes/', '/make/'))].map(p => ({ url: publicUrl + p }));
}
