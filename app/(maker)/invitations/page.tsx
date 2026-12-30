import type { Metadata } from 'next';
import { OnlyExisting } from '@/components/Paused';
import { InviteMaker } from '@/components/invite/InviteMaker';
import { mainAddress } from '@/lib/meta';
import { isPaused } from '@/lib/paused';
import '../invite.css';

export const metadata: Metadata = isPaused('invitations') ? { title: 'Your invitation', robots: { index: false } }
  : { title: 'Make an invitation', description: 'Make an invitation with a 2D or 3D design, send it on WhatsApp and see who is coming.', ...mainAddress('/invitations/') };

export default function Page() {
  const form = <InviteMaker kind="card" />;
  return isPaused('invitations') ? <OnlyExisting>{form}</OnlyExisting> : form;
}
