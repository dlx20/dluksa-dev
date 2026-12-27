export type RGB = [number, number, number];

export const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// Read css color variables
export function readTokens<Name extends string>(
  names: Record<Name, string>,
  parent: Element,
): Record<Name, RGB> {
  const swatch = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;
  const probe = document.createElement("span");
  probe.hidden = true;
  parent.append(probe);
  const result = {} as Record<Name, RGB>;

  for (const name in names) {
    probe.style.color = `var(${names[name]})`;
    swatch.clearRect(0, 0, 1, 1);
    swatch.fillStyle = getComputedStyle(probe).color;
    swatch.fillRect(0, 0, 1, 1);
    const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data;
    result[name] = [r / 255, g / 255, b / 255];
  }
  probe.remove();
  return result;
}


