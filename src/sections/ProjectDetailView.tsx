import { useEffect, useRef } from 'react';
import type { ProjectSpec } from '@/data/portfolio.schema';
import { useExperienceStore } from '@/state/useExperienceStore';

export function ProjectDetailView({ projects }: { projects: readonly ProjectSpec[] }) {
  const slug = useExperienceStore(s => s.activeProjectSlug);
  const open = useExperienceStore(s => s.setActiveProjectSlug);
  const dialog = useRef<HTMLDialogElement>(null);
  const project = projects.find(p => p.slug === slug);
  useEffect(() => {
    if (!project || !dialog.current) return;
    const el = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    el.showModal();
    document.documentElement.classList.add('detail-open');
    return () => {
      el.close();
      document.documentElement.classList.remove('detail-open');
      if (previous?.isConnected && previous !== document.body) previous.focus({ preventScroll: true });
      else document.querySelector<HTMLButtonElement>('.project-layer button')?.focus({ preventScroll: true });
    };
  }, [project]);
  return project && <dialog className="detail" ref={dialog} aria-labelledby="case-title" onCancel={() => open(null)} data-lenis-prevent>
    <div className="detail-inner"><button autoFocus onClick={() => open(null)} className="text-link">← Back to projects</button>
      <p className="eyebrow">{project.category}</p><h2 id="case-title">{project.title}</h2><p className="detail-lead">{project.summary}</p>
      {project.screenshots.map(image => <img key={image.src} src={image.src} alt={image.alt} />)}
      {project.caseStudySections?.map(s => <section key={s.heading}><h3>{s.heading}</h3><p>{s.body}</p></section>)}
      {!!project.technologies.length && <section><h3>Built with</h3><p>{project.technologies.join(' · ')}</p></section>}
      <div className="detail-links">{project.links.github && <a href={project.links.github}>GitHub ↗</a>}
        {project.links.liveDemo && <a href={project.links.liveDemo}>Live demo ↗</a>}</div>
    </div>
  </dialog>;
}
