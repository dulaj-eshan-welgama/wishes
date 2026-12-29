'use client';
import { useEffect, useState, type ReactNode } from 'react';

// Takes the place of a page that lib/paused.ts leaves out for now.
export function Paused() {
  return (
    <main className="wrap paused">
      <h1>This page is not available right now</h1>
      <p>You can still send a wish for another day.</p>
      <a className="btn" href="/#occasions">See our wishes</a>
    </main>
  );
}

// The form for an invitation while new ones are paused: only for changing one that is already online (?id=…).
export function OnlyExisting({ children }: { children: ReactNode }) {
  const [existing, setExisting] = useState<boolean | null>(null);
  useEffect(() => setExisting(new URLSearchParams(location.search).has('id')), []);
  return existing === null ? <main className="wrap paused" aria-busy="true" /> : existing ? children : <Paused />;
}
