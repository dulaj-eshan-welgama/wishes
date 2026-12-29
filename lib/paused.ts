// What the site leaves out for now. Take a name away and it is back everywhere: menu, footer, home page and its own pages.
// Wishes, invitations and wedding websites that were already sent keep working, and people can still change their own.
const PAUSED: string[] = ['graduation', 'wedding', 'invitations', 'wedding-website'];
export const isPaused = (name: string) => PAUSED.includes(name);
