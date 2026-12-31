import Link from "next/link";
import clsx from "clsx";
import { CiBoxList, CiGrid41 } from "react-icons/ci";
import {
  projectsHref,
  toView,
  type ProjectParams,
  type View,
} from "@/lib/projectFilters";
import { VIEW } from "@/lib/spacecraft";

const VIEWS: { id: View; label: string; Icon: typeof CiGrid41 }[] = [
  { id: "grid", label: "Grid view", Icon: CiGrid41 },
  { id: "list", label: "List view", Icon: CiBoxList },
];

type Props = { params: ProjectParams; languages: string[] };

export default function ProjectControls({ params, languages }: Props) {
  const view = toView(params.view);
  const chips = [
    { label: "All", lang: undefined },
    ...languages.map((name) => ({
      label: name,
      lang: name.toLocaleLowerCase(),
    })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        role="group"
        aria-label="Filter by language"
        className="flex flex-wrap gap-3"
      >
        {chips.map(({ label, lang }) => {
          const active = params.lang === lang || (!params.lang && !lang);
          return (
            <Link
              key={label}
              href={projectsHref({ ...params, lang })}
              replace
              scroll={false}
              aria-current={active ? "true" : undefined}
              className={clsx(
                "plate flex h-11 items-center px-3.5",
                active
                  ? "bg-accent text-surface-base [--edge:var(--color-accent)]"
                  : "bg-surface-elevated hover:text-accent hover:[--edge:var(--color-accent)]",
              )}
            >
              {label}
            </Link>
          );
        })}
      </div>
      <div
        role="group"
        aria-label="Layout"
        className="plate flex bg-surface-elevated"
      >
        {VIEWS.map(({ id, label, Icon }) => (
          <Link
            key={id}
            href={projectsHref({ ...params, view: id })}
            replace
            scroll={false}
            aria-label={label}
            aria-current={view === id ? "true" : undefined}
            className={clsx(
              "grid size-11 place-items-center transition-colors hover:text-accent",
              view === id ? "bg-accent/15 text-accent" : "text-fg-muted",
            )}
          >
            <Icon size={22} aria-hidden />
          </Link>
        ))}
      </div>
    </div>
  );
}
