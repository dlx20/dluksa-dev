import { SocialLinks } from "@/lib/constants";
import { FiArrowRight } from "react-icons/fi";

const profiles = SocialLinks.filter(({ url }) => url.startsWith("http"));

export default function SocialTiles() {
  return (
    <ul className="tiles">
      {profiles.map(({ title, url, icon: Icon }) => (
        <li key={title} className="tile">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full min-h-24 items-center gap-4 px-5 sm:px-7"
          >
            <Icon size={24} aria-hidden className="text-accent" />
            <span>
              <span className="block text-body font-medium">{title}</span>
              <span className="block text-smui text-fg-muted">
                {url.replace(/^https:\/\/(www\.)?|\/$/g, "")}
              </span>
            </span>
            <span className="sr-only">(opens in new tab)</span>
            <FiArrowRight
              aria-hidden
              className="ml-auto -rotate-45 text-fg-muted transition-colors group-hover:text-accent"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
