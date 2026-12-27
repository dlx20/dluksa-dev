import Link from "next/link";
import { FiFileText, FiFolder } from "react-icons/fi";
import { WORDMARK, WORDMARK_HEIGHT, WORDMARK_WIDTH } from "@/lib/wordmark";
import HexField from "./HexField";

//shades for hero title ddev
const SHADES = ["crest", "crest", "high", "lit", "lit", "mid", "low"];
const Title = () => (
  <svg
    viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="ddev-title"
  >
    {WORDMARK.map(([x, y, width]) => (
      <rect
        key={`${x} ${y}`}
        x={x}
        y={y}
        width={width}
        height={1}
        fill={`var(--title-${SHADES[y]})`}
      />
    ))}
  </svg>
);

export default function HexHero() {
  return (
    <div data-hero className="hero">
      <HexField />
      <div className="name-box">
        <p className="name-tag">Full-stack and machine learning developer</p>
        <Title />
        <h1 className="font-mono text-2xl leading-tight font-medium tracking-tight sm:text-3xl">
          Dovydas Lukša
        </h1>
        <p className="mt-3 max-w-xl text-body leading-relaxed text-balance text-fg-muted sm:text-base sm:leading-relaxed">
          I build web apps with Next.js and TypeScript, and train machine
          learning models with Python. MSc in robotics and AI.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <Link
            href="/projects"
            transitionTypes={["nav-forward"]}
            className="btn-solid"
          >
            <FiFolder aria-hidden />
            View projects
          </Link>
          <Link
            href="/resume"
            transitionTypes={["nav-forward"]}
            className="btn-outline"
          >
            <FiFileText aria-hidden />
            Resume
          </Link>
        </div>
        <p className="mt-6 flex items-center gap-2.5 text-ui text-fg-muted">
          <span aria-hidden className="status-dot" />
          Open to roles in London
        </p>
      </div>
    </div>
  );
}
