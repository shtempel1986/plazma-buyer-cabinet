interface InvoiceActionsProps {
  url: string;
  downloadName: string;
  downloadLabel: string;
  primary?: boolean;
}

export function InvoiceActions({
  url,
  downloadName,
  downloadLabel,
  primary = false,
}: InvoiceActionsProps) {
  const downloadClass = primary
    ? "inline-flex h-10 w-full items-center justify-center rounded-md bg-[var(--accent)] px-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-strong)]"
    : "inline-flex h-9 w-full items-center justify-center rounded-md border border-[var(--line-strong)] bg-white px-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]";

  return (
    <div className="flex flex-col gap-1.5">
      <a href={url} download={downloadName} className={downloadClass}>
        {downloadLabel}
      </a>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 w-full items-center justify-center rounded-md px-3 text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
      >
        Открыть PDF
      </a>
    </div>
  );
}
