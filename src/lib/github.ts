import { cache } from "react";
import { formatReadme, getReadmeSummary } from "./readme";
import { HIDDEN_REPOS, LOCAL_PROJECTS, REPO_INTROS } from "@/content/projects";

const TOKEN = process.env.GITHUB_ACCESS_TOKEN;
const USERNAME = process.env.GITHUB_USERNAME;

const requireUsername = () => {
  if (!USERNAME) throw new Error("Github username not set!");
  return USERNAME;
};

// check if readme exists - if next template on readme show readme not exists
const isTemplate = (readme: string) =>
  readme.includes("bootstrapped with [`create-next-app`]");

// Project fetched from git types
export type Project = {
  name: string;
  slug: string;
  url: string | null;
  readme: string;
  summary: string;
  description: string | null;
  language: string | null;
  topics: string[];
  homepage: string | null;
  stars: number;
  pushedAt: string;
  license: string | null;
  commit: LatestCommit | null;
};

// Summary for home page without readme data
export type ProjectSummary = Omit<Project, "readme">;

// fetched repo types
type GithubRepo = {
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  default_branch: string;
  description: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  license: { spdx_id: string } | null;
};

// Last commit types
export type LatestCommit = {
  sha: string;
  message: string;
  date: string;
  additions: number;
  deletions: number;
  files: number;
  branch: string;
  url: string;
};

// put all to project object
const toProject = (
  repo: GithubRepo,
  rawReadme = "",
  commit: LatestCommit | null,
): Project => {
  const source =
    !rawReadme || isTemplate(rawReadme)
      ? (REPO_INTROS[repo.name] ?? "")
      : rawReadme;
  const readme = formatReadme(source, repo.full_name, repo.default_branch);

  return {
    slug: repo.name,
    name: repo.name,
    url: repo.html_url,
    readme,
    summary: getReadmeSummary(readme),
    description: repo.description,
    language: repo.language,
    topics: repo.topics ?? [],
    homepage: repo.homepage || null,
    stars: repo.stargazers_count,
    pushedAt: repo.pushed_at,
    license:
      repo.license && repo.license.spdx_id !== "NOASSERTION"
        ? repo.license.spdx_id
        : null,
    commit,
  };
};

// request template
const request = async ({
  url,
  headers = {},
  responseType = "json",
}: {
  url: string;
  headers?: Record<string, string>;
  responseType?: "json" | "text";
}) => {
  const res = await fetch(url, {
    headers: {
      ...(TOKEN && { Authorization: `Bearer ${TOKEN}` }),
      "User-Agent": "ddev-portfolio",
      ...headers,
    },
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    throw new Error(
      `Github request failed: ${res.status} ${res.statusText} (${url})`,
    );
  }
  return responseType === "text" ? await res.text() : await res.json();
};

// Fetch json data from url
const fetchJson = async <T>(url: string): Promise<T> => {
  return await request({ url });
};

// fetch the repos
const fetchGithubRepos = async (): Promise<GithubRepo[]> => {
  const repos = await request({
    url: `https://api.github.com/users/${encodeURIComponent(requireUsername())}/repos?per_page=100&sort=pushed`,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  return repos as GithubRepo[];
};

// Fetch the repo

export const fetchRepoReadme = cache(
  async (repoName: string): Promise<string | null> => {
    try {
      const readme = await request({
        url: `https://api.github.com/repos/${encodeURIComponent(requireUsername())}/${encodeURIComponent(repoName)}/readme`,
        headers: {
          Accept: "application/vnd.github.raw+json",
        },
        responseType: "text",
      });
      return readme;
    } catch (error) {
      console.error(
        `Failed to fetch README.md file for repo ${repoName}:`,
        error,
      );
      return null;
    }
  },
);

export type githubCommit = {
  sha: string;
  commit: { message: string; author: { date: string } | null };
  stats?: { additions: number; deletions: number };
  files?: unknown[];
  html_url: string;
};

export const fetchLatestCommit = cache(
  async (repoName: string, branch: string): Promise<LatestCommit | null> => {
    const baseUrl = `https://api.github.com/repos/${encodeURIComponent(requireUsername())}/${encodeURIComponent(repoName)}`;

    try {
      const commit = await fetchJson<githubCommit>(
        `${baseUrl}/commits/${encodeURIComponent(branch)}`,
      );
      return {
        sha: commit.sha.slice(0, 7),
        message: commit.commit.message.split("\n")[0],
        date: commit.commit.author?.date ?? "",
        additions: commit.stats?.additions ?? 0,
        deletions: commit.stats?.deletions ?? 0,
        files: commit.files?.length ?? 0,
        branch,
        url: commit.html_url
      };
    } catch (error) {
      console.error(
        `Failed to fetch latest commit for repo ${repoName}: `,
        error,
      );
      return null;
    }
  },
);

// fetch all projects repos on git
export const getProjects = cache(async (): Promise<Project[]> => {
  const repos = (await fetchGithubRepos()).filter(
    (repo) => !repo.fork && !repo.archived && !HIDDEN_REPOS.includes(repo.name),
  );
  const projects = await Promise.all(
    repos.map(async (repo) => {
      const [readme, commit] = await Promise.all([
        fetchRepoReadme(repo.name),
        fetchLatestCommit(repo.name, repo.default_branch),
      ]);
      return toProject(repo, readme ?? "", commit);
    }),
  );

  // Newest push first, then work that isn't on GitHub
  return [...projects, ...LOCAL_PROJECTS].sort((a, b) =>
    b.pushedAt.localeCompare(a.pushedAt),
  );
});

// get specific repo/project by name
export const getProject = async (slug: string): Promise<Project | undefined> =>
  (await getProjects()).find((project) => project.slug === slug);
