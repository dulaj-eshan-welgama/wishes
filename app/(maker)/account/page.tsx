import type { Metadata } from 'next';
import { Account } from '@/components/invite/Account';
import '../invite.css';

export const metadata: Metadata = { title: 'My invitations', description: 'Your invitations and the replies from your guests.' };

export default function Page() { return <Account />; }
