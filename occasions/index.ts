import { isPaused } from '@/lib/paused';
import { birthday } from './birthday';
import { graduation } from './graduation';
import { newYear } from './new-year';
import type { Occasion } from './types';
import { valentine } from './valentine';
import { wedding } from './wedding';

// Every occasion the site knows, in menu order.
export const occasions: Record<string, Occasion> = { 'new-year': newYear, valentine, birthday, graduation, wedding };
// The ones people can see and choose now. The others only serve wishes that were already sent.
export const openOccasions = Object.entries(occasions).filter(([id]) => !isPaused(id));
// Used for a link that names none. The first links sent were Valentines.
export const firstOccasion = 'valentine';

// One page is built for each occasion.
export const occasionPages = () => Object.keys(occasions).map(occasion => ({ occasion }));

// The designs people can choose. Retired ones only serve wishes that were already sent.
export const offered = (occasion: string) => Object.keys(occasions[occasion].designs).filter(d => !occasions[occasion].designs[d].retired);
