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
        </div>
        {commit && (
          <div className="flex flex-col text-smui border-t border-fg-muted/20 pt-2">
            {/* commit SHA, message and time */}
            <div className="">
              <span className="flex items-center">
                <a
                  href={commit?.url}
                  target="_blank"
                  rel="noreferrer"
                  className="relative z-10 hover:underline text-accent"
                >
                  {project.commit?.sha}
                </a>
                <span className="flex-1 truncate px-2">
                  {project.commit?.message}
                </span>
                <span className="">
                  {project.url ? <TimeAgo commitTime={project.pushedAt} /> : ""}
                </span>
              </span>
            </div>
            {/* commit additions, deletions, files chaged and branch */}
            <div>
              <span className="flex items-center justify-between">
                <span className="flex">
                  <span className="">
                    <span className="text-success">+{commit?.additions} </span>
                    <span className="text-danger">-{commit?.deletions}</span>
                  </span>
                  <span className="px-4">
                    {commit?.files}{" "}
                    {commit?.files === 1 ? "file" : "files"}{" "}
                  </span>
                </span>
                <span>on {project.commit?.branch}</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
