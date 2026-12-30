// The site's own address. While it is empty, links use the address the page is opened from.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');

// The address Google should list, whichever address a page is opened from.
export const publicUrl = siteUrl || 'https://wishes.ddworks.online';

// Longest message the form accepts. The message travels inside the link, so keep it modest.
export const maxMessage = 300;

// The New Year countdown sends people who opened a wish here, whichever address the wish was sent from.
export const makeNewYear = publicUrl + '/make/new-year/';
