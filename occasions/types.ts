export type Words = {
  label: string; greeting: string; sent: string; open: string; sign: string;
  reply: string; make: string; replyText: string; share: string;
  starters: Record<string, string>;
};
export type Theme = {
  label: string; bg: string; glow: string; ink: string; button: string; buttonInk: string;
  petal: string; core: string; blush: string; shade: string; inner: string;
};
export type Design = { label: string; theme: string; caption?: boolean };
export type Wish = {
  to: string; from: string; message: string;
  lang: string; theme: string; design: string; motion: string;
};
export type Occasion = {
  designs: Record<string, Design>;
  sample: Wish;
  words: Record<string, Words>;
  themes: Record<string, Theme>;
};
