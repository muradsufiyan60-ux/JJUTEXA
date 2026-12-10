import React from 'react';
import { ExternalLink, Github, Users } from 'lucide-react';
import type { Project } from '../../types';
import { MediaImage } from '../common/MediaImage';
import { StatusBadge } from '../common/StatusBadge';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-[#3B8BFF]/40 hover:shadow-card-hover">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0B1F3B]">
        <MediaImage
          src={project.image}
          alt={project.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="rounded-full bg-[#0B1F3B]/85 px-2.5 py-0.5 text-xs font-semibold text-white">
            {project.category}
          </span>
          <StatusBadge status={project.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="text-lg font-bold leading-snug text-[#0B1F3B]">{project.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">{project.description}</p>

          <p className="mt-3 flex items-center gap-1.5 text-xs text-[#5B6B7F]">
            <Users className="h-3.5 w-3.5 shrink-0 text-[#3B8BFF]" />
            <span className="truncate font-medium text-[#0B1F3B]">
              {project.teamMembers.join(', ')}
            </span>
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-[#F6F8FB] px-2 py-0.5 text-xs font-medium text-[#0B1F3B]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {(project.githubUrl || project.liveDemoUrl) && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-[#0B1F3B] transition hover:bg-[#F6F8FB]"
              >
                <Github className="h-3.5 w-3.5" />
                Repository
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B8BFF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2F74DB]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
