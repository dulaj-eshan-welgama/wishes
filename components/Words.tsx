// Letters that may stand alone. Sinhala, Tamil and other joined writing, and emoji, always stay whole words.
const PLAIN = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{N}\p{P}\p{Sc}\p{Sm}\p{M}]+$/u;
const split = (word: string) => word.normalize('NFC').match(/\P{M}\p{M}*/gu) || [word];

// Wraps each word so it can move on its own. With `letters`, words in plain letters are split further, one piece for each letter.
// A split word is hidden from screen readers, which would spell it out, and written once more for them.
export function Words({ children, letters }: { children: string; letters?: boolean }) {
  const parts = children.split(/(\s+)/).filter(Boolean);
  const whole = (part: string, i: number) => <span className="w" key={i}><span>{part}</span></span>;
  if (!letters || !parts.some(p => PLAIN.test(p))) return parts.map((part, i) => part.trim() ? whole(part, i) : part);
  return <>
    <span className="said">{children}</span>
    <span className="letters" aria-hidden="true">{parts.map((part, i) =>
      !part.trim() ? part : PLAIN.test(part) ? <span className="word" key={i}>{split(part).map(whole)}</span> : whole(part, i))}</span>
  </>;
}
