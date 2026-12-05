"use client";

import { useState } from "react";

export function RevealSolution({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && <div aria-live="polite">{children}</div>}
      <div className="flex">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="btn bg-ink text-card hover:bg-navy cursor-pointer"
        >
          {open ? "Lösung verbergen" : "Lösung zeigen"}
        </button>
      </div>
    </>
  );
}
