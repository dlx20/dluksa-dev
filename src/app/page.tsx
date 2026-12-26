import GithubActivity from "@/components/GithubActivity";
import PageSection from "@/components/PageSection";
import { getActivity } from "@/lib/activity";
import { getProjects } from "@/lib/github";

export default async function Home() {
  const [activity, projects] = await Promise.all([getActivity(), getProjects().catch(() => [])]);

  return (
    <main>
      <PageSection title="My projects">
        <ul className="tile p-6">
          {projects.map(({ slug, name, summary }) => (
            <li key={slug} className="py-2">
              <b>{name}</b> <span className="text-fg-muted">{summary}</span>
            </li>
          ))}
        </ul>
      </PageSection>
      <PageSection alt title="A year on GitHub">
        {activity ? <GithubActivity activity={activity} /> : <p>GitHub isn&apos;t answering.</p>}
      </PageSection>
    </main>
  );
}