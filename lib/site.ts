// The site's own address. While it is empty, links use the address the page is opened from.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');

// Longest message the form accepts. The message travels inside the link, so keep it modest.
export const maxMessage = 300;
