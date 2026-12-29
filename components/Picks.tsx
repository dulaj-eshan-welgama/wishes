import { Fragment, type ReactNode } from 'react';

type Props = {
  name: string; value: string; onPick: (value: string) => void;
  options: { id: string; label: ReactNode; group?: string }[]   // a group's name shows above its first choice;
  className?: string; labelledBy?: string; label?: string;
};

// A row of choices where one is always selected.
export function Picks({ name, value, onPick, options, className = 'row', labelledBy, label }: Props) {
  return (
    <div id={name + 's'} className={className} role="radiogroup" aria-labelledby={labelledBy} aria-label={label}>
      {options.map((o, i) => (
        <Fragment key={o.id}>
          {o.group && o.group !== options[i - 1]?.group && <p className="group-name">{o.group}</p>}
          <label className="pick">
            <input type="radio" name={name} id={`${name}-${o.id}`} value={o.id} checked={o.id === value} onChange={() => onPick(o.id)} />
            <span>{o.label}</span>
          </label>
        </Fragment>
      ))}
    </div>
  );
}
