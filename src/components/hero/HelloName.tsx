"use client";

import { useState } from "react";

// Point at my first name, or tab to it, and the handle slides out
export default function HelloName() {
  const [open, setOpen] = useState(false);
  const show = () => setOpen(true);

  return (
    <button
      type="button"
      className="hello-name"
      data-open={open ? "" : undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && show()}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onClick={show}
      onFocus={show}
      onBlur={() => setOpen(false)}
    >
      <span className="hello-letter">D</span>ovydas
      <span aria-hidden className="hello-handle">&nbsp;&apos;ddev&apos;</span>
    </button>
  );
}
