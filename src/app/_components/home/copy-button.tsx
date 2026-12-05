"use client";

import { useState } from "react";

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked: the value stays visible to copy by hand
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${label} kopieren`}
      className="min-h-[44px] px-4 border border-ink bg-transparent text-[15px] font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-ink hover:text-card"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="8" y="8" width="13" height="13" />
        <path d="M16 8V3H3v13h5" />
      </svg>
      <span aria-live="polite">{copied ? "Kopiert" : "Kopieren"}</span>
    </button>
  );
}
