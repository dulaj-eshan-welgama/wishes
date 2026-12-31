// The New Year's Eve beach at /beach/. Every time here is by the visitor's own clock.
import { starts, year } from './new-year';

export const midnight = starts;

// Runs before the page is drawn. maker.css shows the beach on the home page and in the menu only while this is set.
export const festivalScript = `{let n=Date.now(),y=+new Date(${year},0,1);if(n>=y-864e5&&n<y+36e5)document.documentElement.dataset.festival='on'}`;

// For trying the show early: /beach/?show=-40 starts 40 seconds before midnight, ?show=60 one minute after it.
export const shift = () => {
  const s = new URLSearchParams(location.search).get('show');
  return s && Number.isFinite(+s) ? midnight() + +s * 1000 - Date.now() : 0;
};
