import Link from "next/link";
import type { ProjectSummary } from "@/lib/github";
import type { View } from "@/lib/projectFilters";
import { FEATURED } from "@/content/projects";
import ProjectCard, { projectTags } from "./ProjectCard";
import TimeAgo from "./TimeAgo";
import TechBadge from "./TechBadge";

type ProjecGridProps = {
  projects: ProjectSummary[];
  view?: View;
  query?: string;
  lang?: string;
};

const matches = (project: ProjectSummary, query: string, lang: string) => {
  const fields = [
    project.name,
    project.summary,
    project.description ?? "",
    project.language ?? "",
    ...project.topics,
  ];
  return (
    (!lang || project.language?.toLowerCase() === lang) &&
    fields.some((field) => field.toLowerCase().includes(query))
  );
};

export default function ProjectGrid({
  view = "grid",
  projects,
  query = "",
  lang = "",
}: ProjecGridProps) {
  const shown = projects.filter((project) =>
    matches(project, query.trim().toLowerCase(), lang.toLowerCase()),
  );

  // Featured project excluded
  const featured =
    view === "grid" && !query && !lang
      ? shown.find(({ slug }) => slug === FEATURED.slug)
      : undefined;
  const cards = featured
    ? [featured, ...shown.filter((project) => project !== featured)]
    : shown;

  return (
    <div className="flex flex-col gap-5">
      <p role="status" className="text-smui text-fg-muted">
        {shown.length} {shown.length === 1 ? "project" : "projects"}
      </p>
      {shown.length === 0 && (
        <div className="tile flex flex-col items-start gap-3 p-6">
          <p>
            {query ? (
              <>No projects match &quot;{query}&quot;.</>
            ) : (
              "No projects here yet."
            )}
          </p>
          <Link href={`/projects`} className="link-draw text-accent">
            Clear filters
          </Link>
        </div>
      )}

      {view === "grid" ? (
        <div className="tiles md:grid-cols-2">
          {cards.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              headingLevel="h2"
              wide={project === featured}
            />
          ))}
        </div>
      ) : (
        shown.length > 0 && (
          <ul className="tile divide-y divide-fg-muted/15">
            {shown.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  transitionTypes={["nav-forward"]}
                  className="group grid gap-x-5 gap-y-2 px-4 py-4.5 transition-colors hover:bg-surface-elevated md:grid-cols-[16rem_minmax(0,1fr)_auto_7rem] md:items-center"
                >
                  <h2 className="truncate font-display text-lg leading-tight transition-colors group-hover:text-accent">
                    {project.name}
                  </h2>
                  <span className="truncate text-ui text-fg-muted">
                    {(project.summary || project.description || "").replace(
                      /[*_`]/g,
                      "",
                    )}
                  </span>
                  <span className="flex text-smui gap-1.5">
                    {projectTags(project)
                      .slice(0, 2)
                      .map((tag) => (
                        <TechBadge key={tag} name={tag} />
                      ))}
                  </span>

                  <TimeAgo commitTime={project.pushedAt} className="text-smui text-fg-muted md:text-right" />
                </Link>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}
