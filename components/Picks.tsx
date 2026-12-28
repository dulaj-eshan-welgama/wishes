import type { ReactNode } from 'react';

type Props = {
  name: string; value: string; onPick: (value: string) => void;
  options: { id: string; label: ReactNode }[];
  className?: string; labelledBy?: string; label?: string;
};

// A row of choices where one is always selected.
export function Picks({ name, value, onPick, options, className = 'row', labelledBy, label }: Props) {
  return (
    <div id={name + 's'} className={className} role="radiogroup" aria-labelledby={labelledBy} aria-label={label}>
      {options.map(o => (
        <label className="pick" key={o.id}>
          <input type="radio" name={name} id={`${name}-${o.id}`} value={o.id} checked={o.id === value} onChange={() => onPick(o.id)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
