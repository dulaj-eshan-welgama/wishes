import type { Metadata } from 'next';
import { Account } from '@/components/invite/Account';
import '../invite.css';

export const metadata: Metadata = { title: 'My account', robots: { index: false } };

export default function Page() { return <Account />; }
