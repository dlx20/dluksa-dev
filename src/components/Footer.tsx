import Link from "next/link";
import Scene from "./Scene";
import Wordmark from "./Wordmark";
import { EMAIL, navLinks, SocialLinks } from "@/lib/constants";

const columns = [
  { title: "Pages", links: navLinks },
  {
    title: "Elsewhere",
    links: [
      ...SocialLinks.filter(({ url }) => url.startsWith("http")),
      { title: "Email", url: `mailto:${EMAIL}` },
      { title: "RSS", url: "/rss.xml" },
      { title: "Source code", url: "https://github.com/dlx20/dluksa.dev" },
    ],
  },
];

const linkClass =
  "inline-flex min-h-8 items-center text-ui text-fg-muted transition-colors hover:text-accent";

export default function Footer() {
  return (
    <footer data-ground="deep" className="site-footer mt-auto bg-surface-deep">
      <div className="line-top bg-surface-base">
        <div className="relative h-24 overflow-hidden border-b border-accent sm:h-32">
          <Scene outline />
        </div>
      </div>
      <div className="wrap grid grid-cols-2 gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col items-start gap-5 md:col-span-1">
          <Wordmark className="h-7 w-30" />
          <p className="text-ui leading-relaxed text-fg-muted">
            Dovydas Luksa
            <br />
            Full-stack developer, London
          </p>
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-lg leading-tight">{title}</h2>
            <ul className="mt-3 flex flex-col">
              {links.map((link) => (
                <li key={link.title}>
                  {link.url.startsWith("/") && !link.url.includes(".") ? (
                    <Link href={link.url} className={linkClass}>
                      {link.title}
                    </Link>
                  ) : (
                    <a href={link.url} className={linkClass}>
                      {link.title}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
