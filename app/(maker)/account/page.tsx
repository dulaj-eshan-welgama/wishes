import type { Metadata } from 'next';
import { Account } from '@/components/invite/Account';
import '../invite.css';

export const metadata: Metadata = { title: 'My account' };

export default function Page() { return <Account />; }
