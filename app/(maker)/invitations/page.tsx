import type { Metadata } from 'next';
import { InviteMaker } from '@/components/invite/InviteMaker';
import '../invite.css';

export const metadata: Metadata = { title: 'Make an invitation', description: 'Make an invitation with a 2D or 3D design, send it on WhatsApp and see who is coming.' };

export default function Page() { return <InviteMaker kind="card" />; }
