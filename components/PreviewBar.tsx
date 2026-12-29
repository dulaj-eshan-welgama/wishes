const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// The bar above a form's preview: a switch between the two things the other person sees, and full screen.
// On a phone everything stays on one line. Pressing the side that is already on plays it again.
export function PreviewBar({ views, second, onShow, full, onFull }: { views?: [string, string]; second: boolean; onShow: (second: boolean) => void; full: boolean; onFull: () => void }) {
  return (
    <div className="tools">
      <h2>Preview</h2>
      {views && <div className="switch" role="group" aria-label="What to preview">
        {views.map((name, i) => <button type="button" key={name} aria-pressed={second === !!i} onClick={() => onShow(!!i)}>{name}</button>)}
      </div>}
      <button id="full" className="size" type="button" aria-label={full ? 'Back to editing' : 'Full screen'} onClick={onFull}>
        {full ? <><Icon d="M15 5l-7 7 7 7" /><span>Edit</span></> : <><Icon d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /><span>Full screen</span></>}
      </button>
    </div>
  );
}
