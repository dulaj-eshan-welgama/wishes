import { Card } from '@/components/Card';
import { cardMeta } from '@/lib/meta';
import { firstOccasion } from '@/occasions';

// Links sent before there were other occasions open here. Newer ones use /wish/<occasion>/.
export const metadata = cardMeta('Someone sent you a Valentine', '/images/share-valentine.jpg');

export default function Page() {
  return <>
    <Card occasion={firstOccasion} />
    <noscript><p style={{ padding: 24 }}>Turn on JavaScript to open this wish.</p></noscript>
  </>;
}
