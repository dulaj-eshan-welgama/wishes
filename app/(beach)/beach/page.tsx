import type { Metadata } from 'next';
import { Beach } from '@/components/beach/Beach';
import { mainAddress, shareMeta } from '@/lib/meta';

const title = 'New Year’s Eve on the beach', description = 'Watch the sunset, light a lantern, and see the drone countdown and fireworks at midnight on your own clock.';
export const metadata: Metadata = { title, description, ...shareMeta(title, description, '/images/share-beach.jpg'), ...mainAddress('/beach/') };

export default function Page() {
  return <><Beach /><noscript><p style={{ padding: 24 }}>Turn on JavaScript to see the beach.</p></noscript></>;
}
