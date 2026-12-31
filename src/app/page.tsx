import CopyEmail from "@/components/CopyEmail";
import GithubActivity from "@/components/GithubActivity";
import HelloHero from "@/components/hero/HelloHero";
import PageSection from "@/components/PageSection";
import PageTransition from "@/components/PageTransition";
import ProjectCard from "@/components/ProjectCard";
import SocialTiles from "@/components/SocialTiles";
import { FEATURED } from "@/content/projects";
import { getActivity } from "@/lib/activity";
import { EMAIL } from "@/lib/constants";
import { getProjects } from "@/lib/github";
import { getToday } from "@/lib/today";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default async function Home() {
  const [activity, today, projects] = await Promise.all([
    getActivity(),
    getToday(),
    getProjects().catch((error) => {
      console.error("Failed to load projects:", error);
      return [];
    }),
  ]);

  const otherProjects = projects
    .filter(({ slug }) => slug !== FEATURED.slug)
    .slice(0, 4);

  return (
    <PageTransition>
      <main className="flex w-full flex-1 flex-col">
        <HelloHero />

        {/* Featured section */}
        <PageSection title="Featured project">
          <div className="tiles lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="tile bg-surface-deep h-50 w-auto">
              Visuals of featured project
            </div>
            <div className="tiles lg:grid-rows-[1fr_auto]">
              <div className="tile flex flex-col p-5 sm:p-8">
                <h3 className="font-display text-xl leading-tight sm:text-2xl">
                  Featured title
                </h3>
                <p className="mt-4 text-body leading-relaxed text-fg-muted">
                  Featured description/text
                </p>
                <p className="mt-4 text-body leading-relaxed text-fg-muted">
                  Featured demo text
                </p>
              </div>
            </div>
          </div>
        </PageSection>

        {/* other projects  */}
        <PageSection
          alt
          title="Other projects"
          text="Stars and updates fetched live from git"
          link={{ href: "/projects", label: "All projects" }}
        >
          <div className="tiles md:grid-cols-2">
            {otherProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
          {otherProjects.length === 0 && (
            <p className="tile p-6 text-fg-muted">
              GitHub isn&apos;t answering right now. Try again later...
            </p>
          )}
        </PageSection>

        {/* Github stats section */}
        <PageSection
          title="Github records"
          text={
            <>
              <span className="max-sm:hidden">One hexagon is one day. </span>
              The numbers fetched live from git
            </>
          }
        >
          {activity ? (
            <GithubActivity activity={activity} today={today} />
          ) : (
            <p className="tile p-6 text-fg-muted">
              GitHub isn&apos;t answering right now. Try again later...
            </p>
          )}
        </PageSection>

        {/* Get in touch */}
        <PageSection title="Get in touch">
          <div className="tiles lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="tile flex flex-col items-start gap-5 p-5 sm:p-8">
              <p className="max-w-lg text-lg leading-relaxed">
                I&apos;m looking for full-stack roles in London
              </p>
              <a
                href={`mailto:${EMAIL}`}
                className="font-display text-xl leading-tight text-accent underline-offset-4 hover:underline sm:text-3xl"
              >
                {EMAIL}
              </a>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link
                  href="/contact"
                  transitionTypes={["nav-forward"]}
                  className="btn-solid"
                >
                  Contact Me
                  <FiArrowRight aria-hidden />
                </Link>
                <CopyEmail email={EMAIL}/>
              </div>
            </div>
            <SocialTiles />
          </div>
        </PageSection>
      </main>
    </PageTransition>
  );
}
