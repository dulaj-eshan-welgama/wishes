import type { Metadata } from 'next';
import { OnlyExisting } from '@/components/Paused';
import { InviteMaker } from '@/components/invite/InviteMaker';
import { mainAddress } from '@/lib/meta';
import { isPaused } from '@/lib/paused';
import '../invite.css';

export const metadata: Metadata = isPaused('wedding-website') ? { title: 'Your invitation', robots: { index: false } }
  : { title: 'Make your wedding website', description: 'A wedding website with your photos, the order of the day and a count of the guests who are coming.', ...mainAddress('/wedding-website/') };

export default function Page() {
  const form = <InviteMaker kind="wedding" />;
  return isPaused('wedding-website') ? <OnlyExisting>{form}</OnlyExisting> : form;
}
