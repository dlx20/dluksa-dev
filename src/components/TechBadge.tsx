import clsx from "clsx";

type Props = {
  name?: string;
  size?: "sm" | "md";
};

const sizes = {
  sm: "px-2 py-1 text-smui",
  md: "px-2.5 py-1.5 text-ui leading-none",
};

export default function TechBadge({ name, size = "sm" }: Props) {
  return (
    <span
      className={clsx(
        "inline-flex items-center whitespace-nowrap bg-surface-hovered text-fg-base",
        sizes[size],
      )}
    >
      {name}
    </span>
  );
}
