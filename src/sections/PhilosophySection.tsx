import type { PhilosophyConfig, SocialLink } from '@/data/portfolio.schema';

export function PhilosophySection({ philosophy, socials }: { philosophy: PhilosophyConfig; socials: readonly SocialLink[] }) {
  const contact = socials.find(s => s.label === 'Email') ?? socials[0];
  return <section id="philosophy" className="chapter contact">
    <p className="eyebrow">Collaboration</p>
    <div><h2>{philosophy.headline}</h2><p>{philosophy.pillars.join(' ')}</p>
      {contact ? <a className="text-link" href={contact.href}>{contact.href.startsWith('mailto:') ? contact.href.slice(7) : 'Get in touch'} ↗</a> : <p className="contact-note">Contact details coming soon.</p>}
    </div>
  </section>;
}
