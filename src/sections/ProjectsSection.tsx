import type { ProjectSpec } from '@/data/portfolio.schema';
import { useExperienceStore } from '@/state/useExperienceStore';

export function ProjectsSection({ projects }: { projects: readonly ProjectSpec[] }) {
  const open = useExperienceStore(s => s.setActiveProjectSlug);
  return <section id="projects" aria-label="Selected GitHub projects">
    {projects.map((project, index) => <article key={project.slug} id={project.slug}
      data-flight-stop className={'project-layer layer-' + index}>
      <div className="layer-copy">
        <p className="eyebrow">{project.layer}</p>
        <p className="chapter-count">Selected work <span>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span></p>
        <h2>{project.title}</h2>
        <p className="layer-summary">{project.summary}</p>
        <div className="hero-actions">
          <button className="solid-link" onClick={() => open(project.slug)}>Project notes <span aria-hidden="true">↗</span></button>
          <a className="text-link" href={project.links.github}>GitHub <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <a className="next-layer" href={projects[index + 1] ? '#' + projects[index + 1].slug : '#core'}>
        {projects[index + 1] ? 'Next layer' : 'To the core'} ↓
      </a>
    </article>)}
  </section>;
}
