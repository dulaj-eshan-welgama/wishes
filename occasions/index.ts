import type { Occasion } from './types';
import { valentine } from './valentine';

// Every occasion the site knows. The form makes the first one.
export const occasions: Record<string, Occasion> = { valentine };
export const firstOccasion = Object.keys(occasions)[0];
