import Link from "next/link";
import { FiStar } from "react-icons/fi";
import clsx from "clsx";
import type { ProjectSummary } from "@/lib/github";
import TimeAgo from "./TimeAgo";
import { FiFolder } from "react-icons/fi";
import TechBadge from "./TechBadge";

type ProjectCardProps = {
  project: ProjectSummary;
  className?: string;
  headingLevel?: "h2" | "h3";
  wide?: boolean;
};

export const projectTags = ({ topics, language }: ProjectSummary) =>
  topics.length ? topics.slice(0, 4) : language ? [language] : [];

export default function ProjectCard({
  project,
  className,
  headingLevel: Heading = "h3",
  wide,
}: ProjectCardProps) {
  const summary = (project.summary || project.description || "").replace(
    /[*_`]/g,
    "",
  );
  const tags = projectTags(project).slice(0, 3);
  const commit = project.commit;

  return (
    <article
      className={clsx(
        "tile group flex h-full flex-col",
        wide && "md:col-span-2",
        className,
      )}
    >
      <div
        className={clsx(
          "flex flex-1 flex-col gap-3 p-5 sm:p-6",
          wide && "sm:p-8",
        )}
      >
        {wide && <p className="text-smui text-accent">Featured</p>}
        <div className="flex items-center justify-between gap-3">
          <Heading
            className={clsx(
              "min-w-0 font-display leading-tight transition-colors group-hover:text-accent",
              wide ? "text-xl sm:text-2xl" : "text-xl",
            )}
          >
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["nav-forward"]}
              className="flex items-center gap-2.5 after:absolute after:inset-0"
            >
              <FiFolder
                size={18}
                aria-hidden
                className="shrink-0 text-accent"
              />
              <span className="truncate">{project.name}</span>
            </Link>
          </Heading>
          {project.stars > 0 && (
            <span className="flex items-center gap-1 text-smui text-fg-muted">
              <FiStar size={12} aria-hidden />
              {project.stars}
              <span className="sr-only"> GitHub stars</span>
            </span>
          )}
        </div>
        <p className="line-clamp-3 max-w-2xl text-ui leading-relaxed text-fg-muted">
          {summary || "No description yet."}
        </p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {tags.map((tag) => (
            <li key={tag} className="flex">
              <TechBadge name={tag} />
            </li>
          ))}
        </ul>
      </div>

      {commit && (
        <div className="flex flex-col gap-1 border-t border-fg-muted/20 bg-surface-elevated px-5 py-3 text-smui text-fg-muted sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href={commit.url}
              target="_blank"
              rel="noreferrer"
              className="relative z-10 text-accent hover:underline"
            >
              {commit.sha}
            </a>
            <span className="min-w-0 flex-1 truncate text-fg-base">
              {commit.message}
            </span>
            <span className="shrink-0">
              <TimeAgo commitTime={commit.date || project.pushedAt} />
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-success">+{commit.additions}</span>
            <span className="text-danger">-{commit.deletions}</span>
            <span>
              {commit.files} {commit.files === 1 ? "file" : "files"}
            </span>
            <span className="ml-auto truncate">{commit.branch}</span>
          </div>
        </div>
      )}
    </article>
  );
}
