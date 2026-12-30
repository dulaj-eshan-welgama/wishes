'use client';
import { useEffect, useState } from 'react';

// Takes the place of the New Year pages once New Year is over. maker.css hides the pages themselves.
// It is not in the page before that, because Google would read "have ended" as true.
export function SeasonOver() {
  const [over, setOver] = useState(false);
  useEffect(() => setOver(document.documentElement.dataset.over === 'new-year'), []);
  if (!over) return null;
  return (
    <section className="wrap season-over">
      <h1>New Year wishes have ended</h1>
      <p>You can still send a wish for another day.</p>
      <a className="btn" href="/#occasions">See other wishes</a>
    </section>
  );
}
