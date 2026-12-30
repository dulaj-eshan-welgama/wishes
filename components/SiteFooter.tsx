import { account, inviteLinks, wishLinks } from '@/lib/nav';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <a className="logo" href="/"><img src="/images/wishes-logo-white.webp" alt="Wishes" width={480} height={178} loading="lazy" /></a>
          <p className="line">Wishes you send as a link</p>
          <a className="btn small coffee" href="https://www.buymeacoffee.com/jesrilankawgive" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M13 2.5v3" /></svg>
            Buy me a coffee
          </a>
        </div>
        <nav aria-label="Wishes"><h2>Wishes</h2>{wishLinks.map(l => <a className={l.season ? 'season' : undefined} key={l.href} href={l.href}>{l.label}</a>)}</nav>
        {inviteLinks.length > 0 && <nav aria-label="Invitations"><h2>Invitations</h2>{inviteLinks.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>}
        <nav aria-label="Help"><h2>Help</h2><a href="/#how">How it works</a><a href="/#questions">Questions</a>{account && <a href={account.href}>{account.label}</a>}</nav>
      </div>
      <p className="powered">Powered by <a href="https://ddworks.online/" target="_blank" rel="noopener"><img src="/images/ddworks-logo-white.svg" alt="DDWorks, make your dream software" width={184} height={60} loading="lazy" /></a></p>
    </footer>
  );
}
