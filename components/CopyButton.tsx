"use client";

import { useState } from "react";

interface CopyButtonProps {
  value: string;
  label: string;
}

export function CopyButton({ value, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex h-6 w-6 items-center justify-center rounded border border-[var(--line)] bg-white text-[11px] text-[var(--ink-soft)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
      aria-label={copied ? `${label}: скопировано` : `Скопировать ${label}`}
      title={copied ? "Скопировано" : `Скопировать ${label}`}
    >
      {copied ? "✓" : "⧉"}
    </button>
  );
}
