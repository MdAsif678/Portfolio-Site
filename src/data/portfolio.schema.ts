export interface SocialLink { label: string; href: string; external?: boolean }
export interface HeroIdentity { name: string | null; role: string | null; intro: string | null }
export interface PhilosophyConfig { headline: string; pillars: readonly string[] }
export interface ProjectSpec {
  slug: string;
  title: string;
  layer: string;
  category: string;
  summary: string;
  technologies: readonly string[];
  links: { github: string; liveDemo?: string };
  screenshots: readonly { src: string; alt: string }[];
  caseStudySections: readonly { heading: string; body: string }[];
}

const github = 'https://github.com/MdAsif678';
export const projects: readonly ProjectSpec[] = [
  {
    slug: 'air-forecast', title: 'Air Forecast', layer: 'Upper clouds', category: 'Machine learning',
    summary: 'A day of warning before the air turns unhealthy. A forecasting model for Indian cities.',
    technologies: ['Python', 'Random Forest', 'scikit-learn'],
    links: { github: github + '/Air-Forecast-Model' }, screenshots: [],
    caseStudySections: [
      { heading: 'The question', body: 'Can today’s pollution readings tell us whether tomorrow’s air quality index will cross 100?' },
      { heading: 'The model', body: 'The project compares seven models with a persistence baseline. Its final random forest flags unhealthy days, alongside a regression estimate of the next day’s AQI. The repository includes evaluation on held-out days and unseen monitoring stations.' },
    ],
  },
  {
    slug: 'trustlens', title: 'TrustLens', layer: 'Molecular hydrogen', category: 'Web security',
    summary: 'An evidence trail for suspicious links and messages, from the first check to a verifiable report.',
    technologies: ['Python', 'React', 'TypeScript', 'Gemini', 'Ethereum'],
    links: { github: github + '/Hackmatrix_Breaking_Bugs', liveDemo: 'https://trustlens-check.vercel.app' },
    screenshots: [{ src: '/images/trustlens-report.webp', alt: 'TrustLens risk report with a verdict and the evidence from its checks.' }],
    caseStudySections: [
      { heading: 'The project', body: 'Team Breaking Bugs built TrustLens at HackMatrix. It combines five checks into a rules-based verdict, explains the evidence and can seal a report on Ethereum.' },
      { heading: 'My contribution', body: 'I worked on the analysis pipeline, risk engine, TLS checks, request protection, AI explanations, database design, website design and deployment.' },
    ],
  },
  {
    slug: 'a-share', title: 'A-Share', layer: 'Metallic hydrogen', category: 'Secure file sharing',
    summary: 'Encrypted file delivery with expiring links and an audit trail for each transfer.',
    technologies: ['Python', 'FastAPI', 'AES-256-GCM'],
    links: { github: github + '/A-Share' }, screenshots: [],
    caseStudySections: [
      { heading: 'The project', body: 'A-Share combines authenticated file encryption with time-limited download links. Tamper-evident logging makes the transfer history inspectable.' },
    ],
  },
  {
    slug: 'procurement-desk', title: 'The Procurement Desk', layer: 'Deep interior', category: 'Decision systems',
    summary: 'A rules engine that reads supplier offers, resolves purchasing policy and calculates a response.',
    technologies: ['Python', 'Jupyter', 'Rational arithmetic'],
    links: { github: github + '/datasprint-procurement-desk' }, screenshots: [],
    caseStudySections: [
      { heading: 'The challenge', body: 'Data Sprint 2.0 supplied 2,000 negotiation threads with different currencies, contract terms and policy exceptions. Each thread needs a decision and a traceable reason.' },
      { heading: 'The approach', body: 'The solver identifies the latest offer, normalizes prices with exact fractions and evaluates the applicable rules in priority order. A notebook accompanies the Python solver.' },
    ],
  },
];

export const PORTFOLIO_CONTENT_SHELL = {
  identity: { name: 'Mohammed Asif Ali', role: 'Developer portfolio', intro: 'Exploring the space between software, security, and machine learning.' },
  manifesto: {
    headline: 'Learning through making.',
    subheadline: 'I’m a developer studying at Aliah University in Kolkata. I build web applications and experiment with machine learning.',
    motto: 'Follow a fragment of Saturn’s rings through four projects.',
  },
  philosophy: {
    headline: 'What shall we build?',
    pillars: ['I’m open to collaborations, small experiments, and ideas that need a first prototype.'],
  },
  projects,
  socials: [
    { label: 'Email', href: 'mailto:wasif.md678@gmail.com' },
    { label: 'GitHub', href: github, external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mohammed-asif-ali-0532a731b/', external: true },
  ],
};
