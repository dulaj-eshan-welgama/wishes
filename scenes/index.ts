import type { Theme } from '@/occasions/types';

export type Scene = { open(): void; close(): void; colours(theme: Theme): void; stop(): void };
type StartScene = (canvas: HTMLCanvasElement, slot: HTMLElement, theme: Theme, onFail: () => void) => Scene;

// Each design is a separate download, so a card fetches only the one it uses.
export const scenes: Record<string, () => Promise<{ default: StartScene }>> = {
  'flower-heart': () => import('./flower-heart'),
  balloons: () => import('./balloons'),
  'heart-ring': () => import('./heart-ring'),
  'gift-box': () => import('./gift-box'),
  couple: () => import('./couple'),
  'popup-card': () => import('./popup-card'),
  'birthday-cake': () => import('./birthday-cake'),
  'party-balloons': () => import('./party-balloons'),
  'birthday-gift': () => import('./birthday-gift'),
  'graduation-caps': () => import('./graduation-caps'),
  diploma: () => import('./diploma'),
  'graduation-owl': () => import('./graduation-owl'),
  'wedding-rings': () => import('./wedding-rings'),
  'wedding-cake': () => import('./wedding-cake'),
  'wedding-lamp': () => import('./wedding-lamp')
};
