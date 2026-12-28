import { InvoiceActions } from "@/components/InvoiceActions";
import type { StageCopy } from "@/lib/status";

interface InvoiceView {
  number: string;
  url: string;
  downloadName: string;
  downloadLabel: string;
  note: string;
}

interface SummaryPanelProps {
  copy: StageCopy;
  stage: "accepted" | "sourcing" | "offer_ready" | "invoice_issued" | "shipped";
  matchedCount: number;
  totalCount: number;
  formattedTotal: string;
  totalLabel: string;
  totalNote: string;
  invoice: InvoiceView;
  canApprove: boolean;
  showInvoiceDownload: boolean;
  invoicePendingNote: string;
  onApproveOffer: () => void;
}

export function SummaryPanel({
  copy,
  stage,
  matchedCount,
  totalCount,
  formattedTotal,
  totalLabel,
  totalNote,
  invoice,
  canApprove,
  showInvoiceDownload,
  invoicePendingNote,
  onApproveOffer,
}: SummaryPanelProps) {
  return (
    <section className="flex flex-col gap-3">
      <div
        className={`rounded-lg border px-4 py-3 ${
          copy.actionRequired
            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
            : "border-[var(--line)] bg-white"
        }`}
      >
        <h2 className="text-sm font-semibold text-[var(--ink)]">{copy.title}</h2>
        <p className="mt-2 text-sm leading-5 text-[var(--ink)]">{copy.now}</p>

        {stage === "sourcing" ? (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-[var(--ink)]">
              <span>Подбор</span>
              <span className="font-semibold tabular-nums">
                {matchedCount} из {totalCount} подобрано
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--paper-strong)]">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${(matchedCount / totalCount) * 100}%` }}
              />
            </div>
          </div>
        ) : null}

        {canApprove ? (
          <div className="mt-3">
            <button
              type="button"
              onClick={onApproveOffer}
              className="inline-flex h-9 w-full items-center justify-center rounded-md bg-[var(--ink)] px-3 text-sm font-semibold text-white transition hover:bg-[var(--ink-strong)]"
            >
              Согласовать состав
            </button>
          </div>
        ) : null}
      </div>

      <aside className="rounded-lg border border-[var(--line)] bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Счёт</h2>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
            {totalLabel}
          </p>
        </div>
        <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-[var(--ink)]">
          {formattedTotal}
        </p>
        <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">{totalNote}</p>

        <div className="mt-3 border-t border-[var(--line)] pt-3">
          {showInvoiceDownload ? (
            <>
              <p className="text-xs font-medium text-[var(--ink)]">Счёт {invoice.number}</p>
              <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">{invoice.note}</p>
              <div className="mt-2">
                <InvoiceActions
                  url={invoice.url}
                  downloadName={invoice.downloadName}
                  downloadLabel={invoice.downloadLabel}
                  primary
                />
              </div>
            </>
          ) : (
            <p className="text-xs leading-5 text-[var(--ink-soft)]">{invoicePendingNote}</p>
          )}
        </div>
      </aside>
    </section>
  );
}
