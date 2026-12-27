import { WORDMARK, WORDMARK_HEIGHT, WORDMARK_WIDTH } from "@/lib/wordmark";

const PATH = WORDMARK.map(([x, y, width]) => `M${x} ${y}h${width}v1h-${width}z`).join("");

export default function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`} shapeRendering="crispEdges" aria-hidden="true" className={className}>
      <path d={PATH} className="fill-accent" />
    </svg>
  );
}
