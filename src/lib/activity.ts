import { cache } from "react";
import { HIDDEN_REPOS } from "@/content/projects";

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

export type Activity = {
  total: number;
  activeDays: number;
  longestStreak: number;
  busiest: Day;
  weeks: Day[][];
  languages: { name: string; share: number }[];
};

const QUERY = `query ($login: String!) {
    user(login:$login) {
        contributionsCollection {
            contributionCalendar {
                totalContributions
                weeks {contributionDays {date contributionCount contributionLevel}}
            }
        }
            repositories(first:100, ownerAffiliations: OWNER, isFork:false privacy:PUBLIC) {
                nodes {name languages(first: 10, orderBy:{field:SIZE, direction:DESC}){edges {
                size node {name}}}}
            }
    }
}`;

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

type Response = {
  errors?: { message: string }[];
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: {
            contributionDays: {
              date: string;
              contributionCount: number;
              contributionLevel: keyof typeof LEVELS;
            }[];
          }[];
        };
      };
      repositories: {
        nodes: {
          name: string;
          languages: {
            edges: {
              size: number;
              node: {
                name: string;
              };
            }[];
          };
        }[];
      };
    } | null;
  };
};

export const getActivity = cache(async (): Promise<Activity | null> => {
  const { GITHUB_USERNAME: login, GITHUB_ACCESS_TOKEN: token } = process.env;
  if (!login || !token) return null; //retunr none if no token as this api always requires key

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        AUthorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "ddev-portfolio",
      },
      body: JSON.stringify({ query: QUERY, variables: { login } }),
      next: { revalidate: 3600 },
    });
    if (!response.ok)
      throw new Error(`${response.status} ${response.statusText}`);
    const { data, errors } = (await response.json()) as Response;
    if (!data?.user) throw new Error(errors?.[0].message ?? "No such user");

    const calendar = data.user.contributionsCollection.contributionCalendar;
    const weeks = calendar.weeks.map(({ contributionDays }) =>
      contributionDays.map(
        ({ date, contributionCount, contributionLevel }): Day => ({
          date,
          count: contributionCount,
          level: LEVELS[contributionLevel],
        }),
      ),
    );
    const days = weeks.flat();

    let streak = 0;
    let longestStreak = 0;
    for (const { count } of days) {
      streak = count ? streak + 1 : 0;
      longestStreak = Math.max(longestStreak, streak);
    }
    const sizes = new Map<string, number>();
    for (const repo of data.user.repositories.nodes) {
      if (HIDDEN_REPOS.includes(repo.name)) continue;
      for (const { size, node } of repo.languages.edges)
        sizes.set(node.name, (sizes.get(node.name) ?? 0) + size);
    }
    const all = [...sizes.values()].reduce((sum, size) => sum + size, 0);

    return {
      total: calendar.totalContributions,
      activeDays: days.filter(({ count }) => count).length,
      longestStreak,
      busiest: days.reduce((best, day) =>
        day.count > best.count ? day : best,
      ),
      weeks,
      languages: [...sizes]
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, size]) => ({ name, share: size / all })),
    };
  } catch (error) {
    console.error("Failed to load github activity:", error);
    return null;
  }
});
