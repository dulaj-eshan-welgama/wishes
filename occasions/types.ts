export type Words = {
  label: string; greeting: string; sent: string; open: string; sign: string;
  reply: string; make: string; replyText: string; share: string;
  starters: Record<string, string>;
  wait?: string; over?: string; love?: string;  // New Year: under the countdown, and after it has ended, and above the sender's name
};
export type Theme = {
  label: string; bg: string; glow: string; ink: string; button: string; buttonInk: string;
  petal: string; core: string; blush: string; shade: string; inner: string;
};
export type Design = { label: string; theme: string; caption?: boolean; starter?: string; retired?: boolean };  // starter: the message idea it begins with. retired: not offered any more, but sent wishes still open
export type Wish = {
  to: string; from: string; message: string;
  lang: string; theme: string; design: string; motion: string;
};
export type Occasion = {
  label: string;                 // in the menu: "Birthday"
  title: string; line: string;   // heading and sentence on the occasion's own page
  thing: string;                 // "Make a ...", "Someone sent you a ..."
  cover: string;                 // the design shown for the whole occasion
  season?: boolean;              // New Year: a countdown page, shown on the site only until lib/new-year.ts says it is over
  toLabel?: string;              // the first name box, when it is not "Their name"

  designs: Record<string, Design>;
  sample: Wish;
  words: Record<string, Words>;
  themes: Record<string, Theme>;
};
