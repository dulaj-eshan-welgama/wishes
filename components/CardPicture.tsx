'use client';
import { useEffect, useRef, useState } from 'react';

// How the greeting drawn on a 2D card arrives. art/lettering.py gives every letter (every word in Sinhala and Tamil) the class t and a start time.
const MOVES = `:host{display:block}svg{display:block;width:100%;height:100%}
:host([data-play]) .t{transform-box:fill-box;transform-origin:50% 50%;animation:var(--n) var(--l,.8s) var(--e,cubic-bezier(.16,.9,.25,1)) calc(1.25s + var(--d,0s)) both}
:host([data-play=rise]) .t,:host([data-play=slide]) .t{--n:t-rise}
:host([data-play=fade]) .t,:host([data-play=glide]) .t{--n:t-fade;--l:1.1s;--e:ease-in-out}
:host([data-play=type]) .t,:host([data-play=bounce]) .t,:host([data-play=stretch]) .t{--n:t-type;--l:.36s;--e:ease-out}
:host([data-play=front]) .t,:host([data-play=spin]) .t{--n:t-front;--l:1s;--e:cubic-bezier(.16,1,.3,1)}
@keyframes t-rise{from{opacity:0;transform:translateY(70px)}}
@keyframes t-fade{from{opacity:0}}
@keyframes t-type{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:none}}
@keyframes t-front{from{opacity:0;transform:scale(3)}}
@media (prefers-reduced-motion:reduce){.t{animation:none!important}}`;

// A finished 2D card with its greeting. It is put into the page as a drawing, so the letters of the greeting can move.
// The shadow root keeps the names and styles inside the drawing apart from the page.
export function CardPicture({ src, open, motion }: { src: string; open?: boolean; motion?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let gone = false;
    setFailed(false);
    fetch(src).then(r => (r.ok ? r.text() : Promise.reject())).then(svg => {
      if (gone || !box.current) return;
      const root = box.current.shadowRoot || box.current.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${MOVES}</style>${svg}`;
    }).catch(() => { if (!gone) setFailed(true); });
    return () => { gone = true; };
  }, [src]);
  // As large as fits. A picture file does this by itself, a drawing inside the page does not.
  useEffect(() => {
    const el = box.current, room = el?.parentElement;
    if (!el || !room) return;
    const fit = new ResizeObserver(() => el.style.setProperty('--wide', Math.min(800, room.clientWidth, (room.clientHeight - 14) * 1.6) + 'px'));
    fit.observe(room);
    return () => fit.disconnect();
  }, [failed]);
  if (failed) return <img className="whole" src={src} alt="" />;
  return <div className="whole" ref={box} data-play={open ? motion : undefined} />;
}
