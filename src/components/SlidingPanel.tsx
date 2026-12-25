import { type ReactNode } from "react";
import clsx from "clsx";

type SlidingPanelProps = {
  open: boolean;
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  closedClassName?: string;
};

const SlidingPanel = ({
  open,
  id,
  label,
  children,
  className,
  closedClassName,
}: SlidingPanelProps) => {
  return (
    <div
      id={id}
      role="region"
      aria-label={label}
      inert={!open}
      className={clsx(
        "absolute inset-x-0 top-0 z-[-1] bg-surface-elevated pt-(--header-h)",
        "shadow-[0_3px_0_var(--edge)] duration-150 motion-reduce:transition-none",
        open ? "transition-opacity" : "transition-[opacity, visibility]",
        !open && ["pointer-events-none invisible opacity-0", closedClassName],
        className,
      )}
    >
      <div
        // animate row transitions
        className={clsx(
          "grid transition-[grid-template-rows] duration-150 ease-[steps(6)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </div>
  );
};

export default SlidingPanel;
