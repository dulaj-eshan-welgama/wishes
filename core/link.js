// Turns a wish into a link and back. The wish lives after the # sign,
// so browsers never send the names or the message to the server.
{
  const KEYS = { to: 't', from: 'f', message: 'm', lang: 'l', theme: 'c', design: 'd', motion: 'a' };
  const LIMITS = { to: 40, from: 40, message: 600, lang: 5, theme: 20, design: 20, motion: 20 };

  Wishes.encode = (occasion, wish) => {
    const small = {};
    for (const k in KEYS) if (wish[k]) small[KEYS[k]] = wish[k];
    const bytes = new TextEncoder().encode(JSON.stringify(small));
    let s = '';
    bytes.forEach(b => { s += String.fromCharCode(b); });
    return occasion + '/' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  // Gives { occasion, wish }. wish is null when the link holds none or is damaged.
  Wishes.decode = hash => {
    const [id, data] = hash.replace(/^#/, '').split('/');
    const occasion = Wishes.occasions.includes(id) ? id : Wishes.occasions[0];
    if (!data) return { occasion, wish: null };
    try {
      const bin = atob(data.replace(/-/g, '+').replace(/_/g, '/'));
      const small = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
      const wish = {};
      for (const k in KEYS) wish[k] = String(small[KEYS[k]] || '').slice(0, LIMITS[k]);
      return { occasion, wish };
    } catch (e) {
      return { occasion, wish: null, damaged: true };
    }
  };

  Wishes.linkFor = (occasion, wish) => {
    const base = Wishes.siteUrl || location.href.split('#')[0].replace(/[^/]*$/, '');
    return base.replace(/\/?$/, '/') + 'wish.html#' + Wishes.encode(occasion, wish);
  };
}
