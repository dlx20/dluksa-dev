import Link from "next/link";
import { FiStar } from "react-icons/fi";
import clsx from "clsx";
import type { LatestCommit, ProjectSummary } from "@/lib/github";
import TimeAgo from "./TimeAgo";
import { FiFolder } from "react-icons/fi";

type ProjectCardProps = {
  project: ProjectSummary;
  className?: string;
  headingLevel?: "h2" | "h3";
  wide?: boolean;
  commit: LatestCommit | null;
};

export const projectTags = ({ topics, language }: ProjectSummary) =>
  topics.length ? topics.slice(0, 4) : language ? [language] : [];

export default function ProjectCard({
  project,
  className,
  headingLevel: Heading = "h3",
  wide,
  commit,
}: ProjectCardProps) {
  const summary = (project.summary || project.description || "").replace(
    /[*_`]/g,
    "",
  );
  const tags = projectTags(project).slice(0, 3);

  return (
    <article
      className={clsx(
        "tile group relative flex h-full flex-col",
        wide && "md:col-span-2 md:flex-row",
        className,
      )}
    >
      {/* <ProjectArt></ProjectArt> */}
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <Heading className="min-w-0 truncate font-display text-xl leading-tight">
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["nav-forward"]}
              className="after:absolute after:inset-0"
            >
              <span className="flex gap-2 items-center hover:text-accent">
                <FiFolder />
                {project.name}
              </span>
            </Link>
          </Heading>
          {project.stars > 0 && (
            <span className="flex items-center gap-1 text-smui text-fg-muted">
              <FiStar size={12} aria-hidden />
              {project.stars}
              <span className="sr-only">GitHub stars</span>
            </span>
          )}
        </div>
        <p className="line-clamp-3 text-ui leading-relaxed text-fg-muted">
          {summary}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2 text-xs text-fg-muted">
          <ul className="flex min-w-0 flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag} className="plate px-2 py-1 whitespace-nowrap ">
                {tag}
              </li>
            ))}
          </ul>
          <span className="shrink-0 py-1">
            {project.url ? (
              <TimeAgo commitTime={project.pushedAt} />
            ) : (
              project.pushedAt.slice(0, 3)
            )}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-fg-muted/20">
            
          {/* additions and deletions */}
          <span className="flex items-center text-smui">
            <span className="text-success">+{commit?.additions}</span>/
            <span className="text-danger">-{commit?.deletions}</span>
          </span>
          <p className="truncate text-smui px-2">{commit?.message}</p>
          {/* commit SHA */}
          <span className="text-smui">{commit?.sha}</span>
        </div>
      </div>
    </article>
  );
}
