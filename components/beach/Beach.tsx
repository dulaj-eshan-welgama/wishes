'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { makeNewYear } from '@/lib/site';
import { makeScene, type Scene } from './scene';
import { makeSound, type Sound } from './sound';

type Phase = 'before' | 'count' | 'party' | 'over';
const phaseOf = (t: number): Phase => (t < -36 ? 'before' : t < 1.2 ? 'count' : t < 3600 ? 'party' : 'over');
const two = (n: number) => String(n).padStart(2, '0');
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const icons = {
  lantern: 'M7 4c3-1.4 7-1.4 10 0l-1.6 13h-6.8zM8.6 17c1.5 1.2 5.3 1.2 6.8 0M12 14c-1.5-1.3-1-2.6 0-3.8 1 1.2 1.5 2.5 0 3.8M12 20v1',
  camera: 'M3 8.5A1.5 1.5 0 0 1 4.5 7H7l1.8-2.5h6.4L17 7h2.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM12 16.5a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4',
  on: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', off: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  close: 'M6 6l12 12M18 6L6 18', turn: 'M4 9V4h5M4.5 4.5l5 5M20 15v5h-5M19.5 19.5l-5-5', left: 'M14.5 5.5L8 12l6.5 6.5', right: 'M9.5 5.5L16 12l-6.5 6.5'
};

export function Beach() {
  const stage = useRef<HTMLDivElement>(null), scene = useRef<Scene | null>(null), sound = useRef<Sound | null>(null), finder = useRef<HTMLDivElement>(null);
  const [t, setT] = useState<number | null>(null), [inside, setInside] = useState(false), [loud, setLoud] = useState(false), [pan, setPan] = useState(.5), [held, setHeld] = useState(0);
  const [camera, setCamera] = useState(false), [wide, setWide] = useState(false), [zoom, setZoom] = useState(1), [flash, setFlash] = useState(0), [photo, setPhoto] = useState<{ url: string; file: File } | null>(null), [note, setNote] = useState('');
  const phase = t === null ? 'before' : phaseOf(t);

  useEffect(() => {
    const s = (sound.current = makeSound()), made = (scene.current = makeScene(stage.current!, s, { pan: p => setPan(q => (Math.abs(p - q) > .02 ? p : q)) }));
    let was = false;
    const tick = () => setT(made.clock()); tick(); const timer = setInterval(tick, 200);
    const hide = () => { if (document.hidden) { was = s.on; if (was) s.stop(.2); } else if (was) s.start(); };
    // The music fades when someone leaves through a link.
    const leave = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a'); if (!a || a.target || a.hasAttribute('download') || !s.on || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault(); s.stop(.6); setTimeout(() => { location.href = a.href; }, 600);
    };
    const back = (e: PageTransitionEvent) => { if (e.persisted && inside) s.start(); };
    document.addEventListener('visibilitychange', hide); document.addEventListener('click', leave); addEventListener('pageshow', back);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', hide); document.removeEventListener('click', leave); removeEventListener('pageshow', back); s.stop(.1); made.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enter = (withSound: boolean) => { if (withSound) { sound.current!.start(); setLoud(true); } setInside(true); };
  const toggle = () => { if (loud) sound.current!.stop(); else sound.current!.start(); setLoud(!loud); };
  const light = () => { scene.current!.lantern(); setHeld(performance.now()); };
  const letGo = () => { scene.current!.letGo(); setHeld(0); };
  useEffect(() => { if (!held) return; const id = setTimeout(() => setHeld(0), 7000); return () => clearTimeout(id); }, [held]);

  const closePhoto = useCallback(() => { setPhoto(p => { if (p) URL.revokeObjectURL(p.url); return null; }); setNote(''); }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (photo) closePhoto(); else setCamera(false); }
      if (e.key === 'ArrowLeft') scene.current?.step(-160);
      if (e.key === 'ArrowRight') scene.current?.step(160);
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [photo, closePhoto]);

  const openCamera = () => { setWide(innerWidth > innerHeight); setZoom(1); setCamera(true); };
  const shoot = async () => {
    const q = finder.current!.getBoundingClientRect(), w = q.width / zoom, h = q.height / zoom;
    sound.current!.shutter(); setFlash(n => n + 1);
    await document.fonts.load('60px Sacramento').catch(() => {});
    const el = scene.current!.photo({ left: q.left + (q.width - w) / 2, top: q.top + (q.height - h) / 2, width: w, height: h }, wide ? 1920 : 1440), c = el.getContext('2d')!;
    // A small line at the bottom, as phones add to their photos.
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const shade = c.createLinearGradient(0, el.height - 260, 0, el.height); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = shade; c.fillRect(0, el.height - 260, el.width, 260);
    c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.font = '62px Sacramento,cursive'; c.fillText(scene.current!.clock() < 0 ? 'New Year’s Eve 2026' : 'Happy New Year 2027', 56, el.height - 62);
    c.font = '500 28px Inter,sans-serif'; c.textAlign = 'right'; c.fillText('wishes.ddworks.online', el.width - 56, el.height - 66);
    el.toBlob(b => { if (!b) { setNote('The photo could not be saved. Try again.'); return; } const file = new File([b], `new-year-beach-${Date.now()}.jpg`, { type: 'image/jpeg' }); setPhoto({ url: URL.createObjectURL(b), file }); }, 'image/jpeg', .92);
  };
  const canShare = photo && typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [photo.file] });
  const share = () => { navigator.share({ files: [photo!.file], title: 'New Year on the beach' }).catch(() => {}); };

  const left = t === null ? 0 : Math.max(0, Math.ceil(-t)), parts: [string, string][] = [[two(Math.floor(left / 3600)), 'hours'], [two(Math.floor(left / 60) % 60), 'minutes'], [two(left % 60), 'seconds']];
  const clock = t !== null && phase === 'before' && <div className="clock" role="timer" aria-label="Time until New Year">{parts.map(([n, word]) => <span key={word}><b suppressHydrationWarning>{n}</b><small>{word}</small></span>)}</div>;

  return (
    <main className={'beach' + (camera ? ' shooting' : '')}>
      <div className="scene" ref={stage} role="img" aria-label="A beach on New Year’s Eve, with bulbs, paper lanterns, a DJ and a crowd by the sea" />
      <p className="hidden" aria-live="polite">{phase === 'party' ? 'Happy New Year 2027' : ''}</p>

      {!camera && <>
        <header>
          <a className="logo" href="/"><img src="/images/wishes-logo-white.webp" alt="Wishes home page" width={480} height={178} /></a>
          {inside && clock}
          <button type="button" className="round" onClick={toggle} aria-label={loud ? 'Turn sound off' : 'Turn sound on'}><Icon d={loud ? icons.on : icons.off} /></button>
        </header>

        {!inside && phase !== 'over' && phase !== 'count' && <section className="card" data-still>
          <h1>{phase === 'party' ? 'Happy New Year!' : 'New Year’s Eve on the beach'}</h1>
          <p>{phase === 'party' ? 'The fireworks go on until 1:00 at night.' : 'Watch the sunset now. At midnight on your clock, drones count down and the fireworks start.'}</p>
          {clock}
          <button type="button" className="btn" onClick={() => enter(true)}>Go to the beach</button>
          <button type="button" className="quiet" onClick={() => enter(false)}>Go without sound</button>
        </section>}
        {phase === 'over' && <section className="card" data-still>
          <h1>Happy New Year 2027</h1>
          <p>The beach party has ended. Thank you for spending midnight with us.</p>
          <a className="btn" href={makeNewYear}>Send a New Year wish</a>
          <a className="quiet" href="/">Go to the home page</a>
        </section>}

        {(inside || phase === 'count') && phase !== 'over' && <>
          {pan > .04 && <button type="button" className="round side left" onClick={() => scene.current!.walk(pan > .6 ? .47 : 0)} aria-label="Walk left, to the bulbs"><Icon d={icons.left} /></button>}
          {pan < .96 && <button type="button" className="round side right" onClick={() => scene.current!.walk(pan < .4 ? .47 : 1)} aria-label="Walk right, to the DJ"><Icon d={icons.right} /></button>}
          <div className="bar">
            {held ? <button type="button" className="btn" onClick={letGo}>Let it fly</button> : <button type="button" className="btn" onClick={light}><Icon d={icons.lantern} />Light a lantern</button>}
            <button type="button" className="btn pale" onClick={openCamera}><Icon d={icons.camera} />Take a photo</button>
          </div>
        </>}
      </>}

      {camera && !photo && <div className={'camera' + (wide ? ' wide' : '')}>
        <div className="finder" ref={finder}><i /><i /><i /><i />{zoom > 1 && <span className="crop" style={{ inset: `${(1 - 1 / zoom) * 50}%` }} />}</div>
        <div className="controls">
          <button type="button" className="round" onClick={() => setCamera(false)} aria-label="Close the camera"><Icon d={icons.close} /></button>
          <button type="button" className="round zoom" onClick={() => setZoom(zoom === 1 ? 1.5 : zoom === 1.5 ? 2 : 1)} aria-label={`Zoom, now ${zoom} times`}>{zoom}×</button>
          <button type="button" className="shutter" onClick={shoot} aria-label="Take the photo" />
          <button type="button" className="round" onClick={() => setWide(!wide)} aria-label={wide ? 'Upright photo' : 'Wide photo'}><Icon d={icons.turn} /></button>
          <button type="button" className="round" onClick={light} aria-label="Light a lantern"><Icon d={icons.lantern} /></button>
        </div>
        {note && <p className="note" role="alert">{note}</p>}
      </div>}
      {flash > 0 && <div className="flash" key={flash} />}
      {photo && <div className="review" role="dialog" aria-modal="true" aria-label="Your photo">
        <img src={photo.url} alt="Your photo of the beach" />
        <div className="row"><a className="btn" href={photo.url} download={photo.file.name}>Download</a>{canShare && <button type="button" className="btn pale" onClick={share}>Share</button>}<button type="button" className="btn pale" onClick={closePhoto}>Take another</button><button type="button" className="quiet" onClick={() => { closePhoto(); setCamera(false); }}>Back to the beach</button></div>
      </div>}
    </main>
  );
}
