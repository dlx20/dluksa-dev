import type { Metadata } from "next";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import ProjectControls from "@/components/ProjectControls";
import ProjectGrid from "@/components/ProjectGrid";
import { PageHeading } from "@/components/PageSection";
import { getProjects } from "@/lib/github";
import { toView, type ProjectParams } from "@/lib/projectFilters";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects by Dovydas, live from github",
  alternates: { canonical: "/projects" },
};

type Props = {
  searchParams: Promise<ProjectParams>;
};

export default function ProjectsPage({ searchParams }: Props) {
  return (
    <PageTransition>
      <main className="wrap flex flex-1 flex-col gap-8 py-10 lg:gap-10 lg:py-16">
        <PageHeading title="Projects">
          Things I built, stack used, updates and latest commits live from
          GitHub
        </PageHeading>
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap justify-between gap-3">
            <Suspense fallback={<div className="h-11 w-64" />}>
              <Controls searchParams={searchParams} />
            </Suspense>
          </div>
          <Suspense fallback={<GridSkeleton />}>
            <Projects searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </PageTransition>
  );
}

const Controls = async ({ searchParams }: Props) => {
  const [params, projects] = await Promise.all([searchParams, getProjects()]);
  const languages = [
    ...new Set(projects.flatMap(({ language }) => language ?? [])),
  ];
  return <ProjectControls params={params} languages={languages} />;
};

const Projects = async ({ searchParams }: Props) => {
  const [{ query, view, lang }, projects] = await Promise.all([
    searchParams,
    getProjects(),
  ]);
  return (
    <ProjectGrid
      query={query}
      lang={lang}
      view={toView(view)}
      projects={projects}
    />
  );
};

const GridSkeleton = () => {
  return (
    <div aria-hidden className="tiles mt-10 md:grid-cols-2">
      {[0, 1, 2].map((index) => (
        <div key={index} className="tile h-96 animate-pulse" />
      ))}
    </div>
  );
};
