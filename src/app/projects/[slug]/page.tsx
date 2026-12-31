import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowRight, FiArrowUpRight, FiGithub, FiGlobe, FiStar } from "react-icons/fi";
import Markdown from "react-markdown";
import PageTransition from "@/components/PageTransition";
import { projectTags } from "@/components/ProjectCard";
import Prose from "@/components/Prose";
import TechBadge from "@/components/TechBadge";
import { getProject, getProjects } from "@/lib/github";

type Props = { params: Promise<{ slug: string }> };
export const instant = false;

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  return project
    ? {
        title: `projects/${project.name}`,
        description: project.summary || project.description,
        alternates: { canonical: `/projects/${project.slug}` },
      }
    : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((entry) => entry.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const { commit, url } = project;

  const links = [
    { href: url, label: "Source on GitHub", icon: FiGithub },
    { href: project.homepage, label: "Live site", icon: FiGlobe },
  ].flatMap(({ href, label, icon }) =>
    href ? [{ href, label, icon }] : [],
  );

  return (
    <PageTransition>

      <main className="wrap flex flex-1 flex-col gap-3 py-4 max-sm:px-3 sm:gap-6 sm:py-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="text-ui text-fg-muted">
          <Link
            href="/projects"
            transitionTypes={["nav-back"]}
            className="link-draw"
          >
            Projects
          </Link>{" "}
          / <span className="text-fg-base">{project.name}</span>
        </nav>

        <header className="tile tile-static flex flex-col gap-4 p-4 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 text-4xl leading-none sm:text-6xl">
              {project.name}
            </h1>
            {project.stars > 0 && (
              <span className="flex items-center gap-1.5 bg-surface-hovered px-2.5 py-0.5 text-ui">
                <FiStar size={14} className="text-accent" aria-hidden />
                {project.stars}
                <span className="sr-only"> GitHub stars</span>
              </span>
            )}
          </div>
          {(project.summary || project.description) && (
            <div className="max-w-3xl text-subheading leading-relaxed [&_code]:text-accent">
              <Markdown disallowedElements={["a"]} unwrapDisallowed>
                {project.summary || project.description}
              </Markdown>
            </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {projectTags(project).map((tag) => (
              <TechBadge key={tag} name={tag} />
            ))}
          </div>
        </header>

        <section
          aria-label="Project details"
          className="flex flex-wrap gap-3 text-ui empty:hidden sm:gap-4.5"
        >
          {commit && (
            <a
              href={commit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="tile group flex flex-1 basis-72 flex-col gap-2.5 p-4 sm:p-5"
            >
              <span className="flex items-center justify-between text-smui text-fg-muted">
                Latest commit
                <FiArrowUpRight
                  aria-hidden
                  className="text-ui transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                />
              </span>
              <span className="wrap-break-word">
                <span className="text-accent group-hover:underline">
                  {commit.sha}
                </span>{" "}
                {commit.message}
              </span>
              <span className="mt-auto flex gap-2.5 text-smui text-fg-muted">
                <span className="text-success">+{commit.additions}</span>
                <span className="text-danger">-{commit.deletions}</span>
                <span>
                  {commit.files} {commit.files === 1 ? "file" : "files"}
                </span>
                <span className="ml-auto">on {commit.branch}</span>
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}

          {links.length > 0 && (
            <ul className="tiles flex-1 basis-72 max-sm:gap-3">
              {links.map(({ href, label, icon: Icon }) => (
                <li key={label} className="tile">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full min-h-18 items-center gap-4 px-4 sm:min-h-24 sm:px-7"
                  >
                    <Icon size={24} aria-hidden className="shrink-0 text-accent" />
                    <span className="min-w-0">
                      <span className="block text-body font-medium">{label}</span>
                      <span className="block truncate text-smui text-fg-muted">
                        {href.replace(/^https?:\/\/(www\.)?|\/$/g, "")}
                      </span>
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                    <FiArrowRight
                      aria-hidden
                      className="ml-auto shrink-0 -rotate-45 text-fg-muted transition-colors group-hover:text-accent"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <article className="tile tile-static flex min-w-0 flex-col gap-6 p-4 sm:p-8">
          {project.readme ? (
            <Prose>{project.readme}</Prose>
          ) : (
            <p className="text-fg-muted">This project has no README yet.</p>
          )}
        </article>

        <nav
          aria-label="More projects"
          className="flex flex-wrap justify-between gap-4 border-t border-fg-muted/20 pt-6 text-ui"
        >
          {previous ? (
            <Link
              href={`/projects/${previous.slug}`}
              transitionTypes={["nav-back"]}
              className="link-draw text-fg-muted"
            >
              ← {previous.name}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/projects/${next.slug}`}
              transitionTypes={["nav-forward"]}
              className="link-draw text-accent"
            >
              {next.name} →
            </Link>
          )}
        </nav>
      </main>
    </PageTransition>
  );
}
