import { account, inviteLinks, wishLinks } from '@/lib/nav';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <a className="logo" href="/"><img src="/images/wishes-logo-white.webp" alt="Wishes" width={480} height={178} /></a>
          <p className="line">Wishes you send as a link</p>
        </div>
        <nav aria-label="Wishes"><h2>Wishes</h2>{wishLinks.map(l => <a className={l.season ? 'season' : undefined} key={l.href} href={l.href}>{l.label}</a>)}</nav>
        {inviteLinks.length > 0 && <nav aria-label="Invitations"><h2>Invitations</h2>{inviteLinks.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>}
        <nav aria-label="Help"><h2>Help</h2><a href="/#how">How it works</a><a href="/#questions">Questions</a>{account && <a href={account.href}>{account.label}</a>}</nav>
      </div>
      <p className="powered">Powered by <a href="https://ddworks-website.vercel.app/" target="_blank" rel="noopener"><img src="/images/ddworks-logo-white.svg" alt="DDWorks, make your dream software" width={184} height={60} loading="lazy" /></a></p>
    </footer>
  );
}
