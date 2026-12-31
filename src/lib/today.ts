import { cacheLife } from "next/cache";
import { HIDDEN_REPOS } from "@/content/projects";

type Commit = {
  sha: string;
  message: string;
  repo: string;
  url: string;
  date: string;
};

export type Today = {
  date: string; // YYYY-MM-DD in London
  commits: number;
  additions: number;
  deletions: number;
  latest: Commit | null;
};

// commits of the last day or so, and the newest ones in case today is empty
const QUERY = `query ($login: String!, $since: GitTimestamp!) {
  user(login: $login) {
    repositories(first: 10, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        name
        defaultBranchRef {
          target {
            ... on Commit {
              recent: history(first: 100, since: $since) { nodes { ...commit } }
              latest: history(first: 5) { nodes { ...commit } }
            }
          }
        }
      }
    }
  }
}
fragment commit on Commit {
  abbreviatedOid
  messageHeadline
  committedDate
  url
  additions
  deletions
  parents { totalCount }
  author { user { login } }
}`;

type CommitNode = {
  abbreviatedOid: string;
  messageHeadline: string;
  committedDate: string;
  url: string;
  additions: number;
  deletions: number;
  parents: { totalCount: number };
  author: { user: { login: string } | null } | null;
};

type Response = {
  errors?: { message: string }[];
  data?: {
    user: {
      repositories: {
        nodes: {
          name: string;
          defaultBranchRef: {
            target: {
              recent?: { nodes: CommitNode[] };
              latest?: { nodes: CommitNode[] };
            };
          } | null;
        }[];
      };
    } | null;
  };
};

// "2026-12-31", also right around midnight and in summer time
const londonDay = (date: Date) =>
  date.toLocaleDateString("en-CA", { timeZone: "Europe/London" });

export async function getToday(): Promise<Today | null> {
  "use cache";
  // fresh numbers every 5 minutes, never older than an hour
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });

  const { GITHUB_USERNAME: login, GITHUB_ACCESS_TOKEN: token } = process.env;
  if (!login || !token) return null;

  const now = new Date();
  // 26 hours always covers today, the exact day is checked below
  const since = new Date(now.getTime() - 26 * 3_600_000).toISOString();

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "ddev-portfolio",
      },
      body: JSON.stringify({ query: QUERY, variables: { login, since } }),
    });
    if (!response.ok)
      throw new Error(`${response.status} ${response.statusText}`);
    const { data, errors } = (await response.json()) as Response;
    if (!data?.user) throw new Error(errors?.[0]?.message ?? "No such user");

    // leave out bots and other people
    const mine = ({ author }: CommitNode) =>
      !author?.user || author.user.login.toLowerCase() === login.toLowerCase();
    const today = londonDay(now);
    const repos = data.user.repositories.nodes.filter(
      ({ name }) => !HIDDEN_REPOS.includes(name),
    );

    const commits = repos
      .flatMap((repo) => repo.defaultBranchRef?.target.recent?.nodes ?? [])
      .filter(mine)
      .filter(
        ({ committedDate }) => londonDay(new Date(committedDate)) === today,
      );
    // a merge repeats the lines of the commits it brings in
    const written = commits.filter(({ parents }) => parents.totalCount < 2);

    const [newest] = repos
      .flatMap(({ name, defaultBranchRef }) =>
        (defaultBranchRef?.target.latest?.nodes ?? [])
          .filter(mine)
          .map((commit) => ({ ...commit, repo: name })),
      )
      .sort((a, b) => Date.parse(b.committedDate) - Date.parse(a.committedDate));

    return {
      date: today,
      commits: commits.length,
      additions: written.reduce((sum, { additions }) => sum + additions, 0),
      deletions: written.reduce((sum, { deletions }) => sum + deletions, 0),
      latest: newest
        ? {
            sha: newest.abbreviatedOid,
            message: newest.messageHeadline,
            repo: newest.repo,
            url: newest.url,
            date: newest.committedDate,
          }
        : null,
    };
  } catch (error) {
    console.error("Failed to load today's commits:", error);
    return null;
  }
}
