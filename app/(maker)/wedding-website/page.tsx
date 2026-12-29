import type { Metadata } from 'next';
import { InviteMaker } from '@/components/invite/InviteMaker';
import '../invite.css';

export const metadata: Metadata = { title: 'Make your wedding website', description: 'A wedding website with your photos, the order of the day and a count of the guests who are coming.' };

export default function Page() { return <InviteMaker kind="wedding" />; }
