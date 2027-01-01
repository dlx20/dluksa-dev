import Link from "next/link";
import clsx from "clsx";
import { CiBoxList, CiGrid41 } from "react-icons/ci";
import {
  projectsHref,
  toView,
  type ProjectParams,
  type View,
} from "@/lib/projectFilters";
import LanguageFilter from "./LanguageFilter";

const VIEWS: { id: View; label: string; Icon: typeof CiGrid41 }[] = [
  { id: "grid", label: "Grid view", Icon: CiGrid41 },
  { id: "list", label: "List view", Icon: CiBoxList },
];

type Props = { params: ProjectParams; languages: string[] };

export default function ProjectControls({ params, languages }: Props) {
  const view = toView(params.view);
  const options = [
    { label: "All", lang: undefined },
    ...languages.map((name) => ({ label: name, lang: name.toLowerCase() })),
  ].map(({ label, lang }) => ({
    label,
    href: projectsHref({ ...params, lang }),
    active: params.lang === lang || (!params.lang && !lang),
  }));

  return (
    <div className="flex justify-between w-full items-center gap-4">
      <LanguageFilter options={options} />
      <div
        role="group"
        aria-label="Layout"
        className="plate flex shrink-0 bg-surface-elevated"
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
