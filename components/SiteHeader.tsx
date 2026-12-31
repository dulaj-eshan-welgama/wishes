import { account, menuLinks } from '@/lib/nav';

// The top of every page except the cards themselves.
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="logo" href="/"><img src="/images/wishes-logo.webp" alt="Wishes" width={480} height={178} /></a>
        <nav aria-label="Main">
          <a className="festival-link" href="/beach/">Beach party</a>
          {menuLinks.map(l => <a className={l.season ? 'season' : undefined} key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        {account && <a className="btn small" href={account.href}>{account.label}</a>}
      </div>
    </header>
  );
}
