'use client';
import type { ComponentProps } from 'react';
import { cardOf, isArt, pictureOf } from '@/lib/art';
import { SceneView } from './SceneView';

// Shows any design. A 3D one is drawn live. A 2D one waits in an envelope and rises out of it.
// With a language it is a finished card with its greeting; without one, the cut-out picture.
export function DesignView({ lang, ...props }: ComponentProps<typeof SceneView> & { lang?: string }) {
  if (!isArt(props.design)) return <SceneView {...props} />;
  return (
    <div id="slot" className={props.open ? 'art out' : 'art'}>
      <div className="art-box" aria-hidden="true">
        <svg className="back" viewBox="0 0 640 640">
          <rect x="70" y="190" width="500" height="330" rx="14" />
          <path className="flap" d="M74 194H566L336 392Q320 404 304 392Z" />
        </svg>
        <img className={lang && 'whole'} src={lang ? cardOf(props.design, lang) : pictureOf(props.design)} alt="" />
        <svg className="front" viewBox="0 0 640 640">
          <path className="side" d="M70 204L290 372L70 508ZM570 204L350 372L570 508Z" />
          <path className="pocket" d="M76 514L298 350Q320 336 342 350L564 514Q560 520 552 520H88Q80 520 76 514Z" />
          <g className="top"><path className="flap" d="M74 194H566L336 392Q320 404 304 392Z" />
            <circle className="seal" cx="320" cy="386" r="36" />
            <path className="heart" d="M320 404C306 392 300 385 300 377A10 10 0 0 1 320 374A10 10 0 0 1 340 377C340 385 334 392 320 404Z" /></g>
        </svg>
      </div>
      {props.children}
    </div>
  );
}
