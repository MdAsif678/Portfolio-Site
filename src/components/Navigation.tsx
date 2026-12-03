import { useEffect, useState } from 'react';

const sections = [['hero', 'Home'], ['manifesto', 'About'], ['projects', 'Projects'], ['philosophy', 'Contact']] as const;

export function Navigation() {
  const [active, setActive] = useState('hero');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const elements = sections.map(([id]) => document.getElementById(id));
    const update = () => {
      const here = elements.filter(el => el && el.getBoundingClientRect().top < innerHeight * 0.48).at(-1);
      setActive(here?.id ?? 'hero');
      setScrolled(scrollY > 20);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <header className={'navigation' + (scrolled ? ' is-scrolled' : '')}>
    <a className="wordmark" href="#hero" aria-label="Astra home"><i className="brand-orbit" aria-hidden="true" />Astra</a>
    <nav aria-label="Primary">{sections.map(([id, label]) =>
      <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>)}</nav>
  </header>;
}
