import { CopyButton } from "@/components/CopyButton";
import type { Payer } from "@/lib/types";

interface PayerCardProps {
  payer: Payer;
}

export function PayerCard({ payer }: PayerCardProps) {
  return (
    <section className="rounded-lg border border-[var(--line)] bg-white px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[var(--ink)]">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
          Плательщик
        </span>
        <span className="font-medium">{payer.name}</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          ИНН {payer.inn}
          <CopyButton value={payer.inn} label="ИНН" />
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          КПП {payer.kpp}
          <CopyButton value={payer.kpp} label="КПП" />
        </span>
        <span>{payer.address}</span>
        <span>{payer.email}</span>
      </div>
    </section>
  );
}
