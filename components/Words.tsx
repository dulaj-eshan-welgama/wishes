// Wraps each word so it can move on its own. Whole words only, never single letters,
// so Sinhala and Tamil letters stay joined correctly.
export function Words({ children }: { children: string }) {
  return children.split(/(\s+)/).filter(Boolean).map((part, i) =>
    part.trim() ? <span className="w" key={i}><span>{part}</span></span> : part);
}
