import { onPageChange, readPage } from "./theme";

export type Surface = {
  context: CanvasRenderingContext2D;
  cols: number;
  rows: number;
} & ReturnType<typeof readPage>;

export function fillWithPixels(
  canvas: HTMLCanvasElement,
  cell: number | ((width: number, height: number) => number),
  paint: (surface: Surface) => void,
) {
  const parent = canvas.parentElement;
  const context = canvas.getContext("2d");
  if (!parent || !context) return () => {};

  const setup = () => {
    const { clientWidth, clientHeight } = parent;
    if (!clientWidth || !clientHeight) return;
    const size =
      typeof cell === "number" ? cell : cell(clientWidth, clientHeight);
    const cols = Math.ceil(clientWidth / size);
    const rows = Math.ceil(clientHeight / size);

    canvas.width = cols;
    canvas.height = rows;
    canvas.style.width = `${cols * size}px`;
    canvas.style.height = `${rows * size}px`;
    paint({ context, cols, rows, ...readPage() });
  };

  setup();
  const resize = new ResizeObserver(setup);
  resize.observe(parent);
  const stop = onPageChange(setup);
  return () => {
    resize.disconnect();
    stop();
  };
}
