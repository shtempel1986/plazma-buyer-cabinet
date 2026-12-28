import { CopyButton } from "@/components/CopyButton";
import type { ShippingBatch } from "@/lib/types";

interface ShippingBatchesProps {
  batches: ShippingBatch[];
  summary: string;
}

export function ShippingBatches({ batches, summary }: ShippingBatchesProps) {
  if (batches.length === 0) {
    return null;
  }

  return (
    <section className="rounded-lg border border-[var(--line)] bg-white p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink)]">Партии отгрузки</h2>
          <p className="text-xs text-[var(--ink-soft)]">Сроки считаются после подтверждения оплаты.</p>
        </div>
        <CopyButton value={summary} label="сводку сроков отгрузки" />
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-2">
        {batches.map((batch) => (
          <article
            key={batch.etaRaw}
            className="rounded-md border border-[var(--line)] bg-[var(--paper)] p-3"
          >
            <p className="text-sm font-semibold text-[var(--ink)]">{batch.etaLabel}</p>
            <ul className="mt-2 space-y-1 text-xs leading-5 text-[var(--ink-soft)]">
              {batch.items.map((item) => (
                <li key={item.id}>
                  {item.clientName}
                  <span className="tabular-nums">
                    {" "}
                    · {item.quantity} {item.unit}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
