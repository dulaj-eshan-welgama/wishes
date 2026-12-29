import { InviteView } from '@/components/invite/InviteView';

// Guests open this page as /i/<name>/. See worker/src/index.ts and vercel.json.
export default function Page() {
  return <>
    <InviteView />
    <noscript><p style={{ padding: 24 }}>Turn on JavaScript to open this invitation.</p></noscript>
  </>;
}
