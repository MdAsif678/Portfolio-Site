import type { SocialLink } from '@/data/portfolio.schema';
import { AudioToggle } from '@/components/AudioToggle';

export function FooterSection({ ownerName, socials }: { ownerName: string | null; socials: readonly SocialLink[] }) {
  return <footer className="footer">
    <a href="#hero" className="footer-name">{ownerName ?? 'Astra'}</a>
    <div className="footer-socials">{socials.map(link => <a key={link.label} href={link.href}>{link.label}</a>)}</div>
    <AudioToggle /><a href="#hero">Back to top ↑</a>
    <small>Planetary maps by <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a>, adapted under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Black hole visualization by <a href="https://svs.gsfc.nasa.gov/13326/">NASA’s Goddard Space Flight Center / Jeremy Schnittman</a>.</small>
  </footer>;
}
