import { birthday } from './birthday';
import { graduation } from './graduation';
import type { Occasion } from './types';
import { valentine } from './valentine';
import { wedding } from './wedding';

// Every occasion the site knows, in menu order. The first is used for a link that names none.
export const occasions: Record<string, Occasion> = { valentine, birthday, graduation, wedding };
export const firstOccasion = Object.keys(occasions)[0];

// One page is built for each occasion.
export const occasionPages = () => Object.keys(occasions).map(occasion => ({ occasion }));
