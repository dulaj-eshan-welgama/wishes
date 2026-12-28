// Settings you may want to change.
window.Wishes = {
  // Once the site is online, put its address here, for example 'https://example.com/'.
  // While it is empty, links use whatever address the page is opened from.
  siteUrl: '',
  // Every occasion here has a file of the same name in /occasions.
  occasions: ['valentine'],
  // Longest message the form accepts. The message travels inside the link, so keep it modest.
  maxMessage: 300,
  registry: {},
  add(id, occasion) { this.registry[id] = occasion; }
};
