import type { ReactNode } from "react";
import clsx from "clsx";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

type PageSectionProps = {
  id?: string;
  title: string;
  text?: ReactNode;
  link?: { href: string; label: string };
  alt?: boolean;
  children: ReactNode;
};

export default function PageSection({
  id,
  title,
  text,
  link,
  alt,
  children,
}: PageSectionProps) {
  return (
    <section
      id={id}
      data-ground={alt ? "deep" : "alt"}
      className={clsx("line-top", alt ? "bg-surface-deep" : "bg-surface-alt")}
    >
      <div className="wrap py-16 lg:py-24">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:mb-9">
          <div>
            <h2 className="text-3xl leading-tight text-balance sm:text-4xl">
              {title}
            </h2>
            {text && (
              <p className="mt-3 max-w-xl text-body leading-relaxed text-fg-muted">
                {text}
              </p>
            )}
          </div>
          {link && <ArrowLink {...link} />}
        </div>
        {children}
      </div>
    </section>
  );
}

// transitioning between pages sliding like effect
export const ArrowLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    {...(href.startsWith("/")
      ? { transitionTypes: ["nav-forward"] }
      : { target: "_blank", rel: "noopener noreferrer" })}
    className="group inline-flex min-h-10 items-center gap-2 text-ui font-medium"
  >
    <span className="link-line">{label}</span>
    <FiArrowRight
      aria-hidden
      className="transition-transform duration-150 ease-[steps(2)] group-hover:translate-x-1"
    />
  </Link>
);

// heading of the page
export function PageHeading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl leading-none text-balance sm:text-6xl">
        {title}
      </h1>
      {children && (
        <div className="max-w-2xl text-body leading-relaxed text-pretty text-fg-muted">
          {children}
        </div>
      )}
    </div>
  );
}
