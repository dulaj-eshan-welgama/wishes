'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Theme } from '@/occasions/types';
import { scenes, type Scene } from '@/scenes';

// Shows one 3D design. The canvas covers the whole page, behind the text, so nothing is cut off
// at the edge of a box; the design itself is drawn inside the slot.
export function SceneView({ design, theme, open, children }: { design: string; theme: Theme; open: boolean; children?: ReactNode }) {
  const host = useRef<HTMLDivElement>(null), slot = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const latest = useRef({ theme, open });
  const [failed, setFailed] = useState('');

  useEffect(() => {
    let gone = false;
    const canvas = document.createElement('canvas');   // a stopped canvas cannot be used again
    canvas.id = 'scene';
    canvas.setAttribute('aria-hidden', 'true');
    const fail = () => { if (!gone) { canvas.remove(); setFailed(design); } };
    host.current!.append(canvas);
    scenes[design]().then(({ default: start }) => {
      if (gone || !slot.current) return;    // another design was picked meanwhile
      scene.current = start(canvas, slot.current, latest.current.theme, fail);
      if (latest.current.open) scene.current.open();
    }).catch(fail);
    return () => {
      gone = true;
      scene.current?.stop();
      scene.current = null;
      canvas.remove();
    };
  }, [design]);

  useEffect(() => { latest.current.theme = theme; scene.current?.colours(theme); }, [theme]);
  useEffect(() => {
    latest.current.open = open;
    if (open) scene.current?.open(); else scene.current?.close();
  }, [open]);

  return <>
    <div ref={host} className="host" />
    <div ref={slot} id="slot">
      {/* No 3D on this device: show a picture of the same design. */}
      {failed === design && <img src={`/images/${design}.webp`} alt="" />}
      {children}
    </div>
  </>;
}
