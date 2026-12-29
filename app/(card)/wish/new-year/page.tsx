import { NewYearCard } from '@/components/new-year/NewYearCard';
import { cardMeta } from '@/lib/meta';
import '../../new-year.css';

export const metadata = cardMeta('Someone sent you a New Year wish', '/images/share-new-year.jpg');

export default function Page() {
  return <>
    <NewYearCard />
    <noscript><p style={{ padding: 24 }}>Turn on JavaScript to open this wish.</p></noscript>
  </>;
}
