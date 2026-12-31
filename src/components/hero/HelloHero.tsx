import Link from "next/link";
import { FiArrowRight, FiFolder, FiMail } from "react-icons/fi";
import CopyEmail from "@/components/CopyEmail";
import { EMAIL, SocialLinks } from "@/lib/constants";
import HelloName from "./HelloName";
import HexField from "./HexField";

const forward = ["nav-forward"];
const profiles = SocialLinks.filter(({ url }) => url.startsWith("http"));

// A plain hello on the left, hexagons in the open space beside it
export default function HelloHero() {
  return (
    <div data-hero className="hero hello">
      <HexField />
      <div className="wrap max-sm:px-[clamp(1rem,9vw,2.25rem)]">
        <div className="name-box hello-box">
          <h1 className="hello-title">
            <span className="hello-hey">Hey! I&apos;m </span>
            <span className="text-accent sm:whitespace-nowrap">
              <HelloName /> Lukša
            </span>
          </h1>
          <p className="hello-ddev">
            <b>ddev</b> = <b>D</b>ovydas + <b>dev</b>eloper
          </p>
          <p className="hello-text">
            I&apos;m a full-stack and machine learning developer. I build{" "}
            <Link href="/projects" transitionTypes={forward}>
              web apps
            </Link>{" "}
            with Next.js and TypeScript, and train{" "}
            <Link
              href="/projects/visual-relative-navigation"
              transitionTypes={forward}
            >
              machine learning models
            </Link>{" "}
            with Python. MSc in robotics and AI. Open to roles in London.
          </p>
          <div className="hello-actions">
            <Link
              href="/projects"
              transitionTypes={forward}
              className="btn-solid"
            >
              <FiFolder aria-hidden />
              View projects
            </Link>
            <Link
              href="/contact"
              transitionTypes={forward}
              className="btn-outline"
            >
              <FiMail aria-hidden />
              Contact me
            </Link>
          </div>
          <ul className="hello-links">
            {profiles.map(({ title, url, icon: Icon }) => (
              <li key={title}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hello-link"
                >
                  <Icon size={17} aria-hidden />
                  {title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <CopyEmail email={EMAIL} label={EMAIL} className="hello-link" />
            </li>
            <li>
              <Link
                href="/resume"
                transitionTypes={forward}
                className="hello-link group"
              >
                My resume
                <FiArrowRight
                  aria-hidden
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
