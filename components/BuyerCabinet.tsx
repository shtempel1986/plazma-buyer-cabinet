"use client";

import { CopyButton } from "@/components/CopyButton";
import { DemoSwitcher } from "@/components/DemoSwitcher";
import { OrderItems } from "@/components/OrderItems";
import { PayerCard } from "@/components/PayerCard";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { ShippingBatches } from "@/components/ShippingBatches";
import { StatusStepper } from "@/components/StatusStepper";
import { SummaryPanel } from "@/components/SummaryPanel";
import { useBuyerOrder } from "@/hooks/useBuyerOrder";
import type { Order } from "@/lib/types";

interface BuyerCabinetProps {
  order: Order;
}

export function BuyerCabinet({ order }: BuyerCabinetProps) {
  const cabinet = useBuyerOrder(order);
  const paymentClass =
    cabinet.paymentTone === "done"
      ? "bg-[var(--ok-soft)] text-[var(--ok)]"
      : cabinet.paymentTone === "wait"
        ? "bg-[var(--sand)] text-[var(--sand-ink)]"
        : "bg-[var(--paper-strong)] text-[var(--ink)]";

  return (
    <div className="min-h-full bg-[var(--canvas)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-soft)]">
              Кабинет покупателя
            </p>
            <h1 className="text-base font-semibold tracking-tight sm:text-lg">
              Заявка № {cabinet.orderNumber}
            </h1>
            <CopyButton value={cabinet.orderNumber} label="номер заявки" />
            <span className="rounded-full bg-[var(--paper)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink)]">
              {cabinet.stageLabel}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${paymentClass}`}>
              Оплата: {cabinet.paymentLabel}
            </span>
          </div>
          <DemoSwitcher
            buttonLabel={cabinet.demoStageLabel}
            stage={cabinet.stage}
            payment={cabinet.payment}
            stageOptions={cabinet.stageOptions}
            paymentOptions={cabinet.paymentOptions}
            onStageChange={cabinet.setStage}
            onPaymentChange={cabinet.setPayment}
            onReset={cabinet.resetDemo}
          />
        </div>
      </header>

      <main className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 sm:px-6">
        <StatusStepper steps={cabinet.stepperSteps} />
        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_352px] lg:items-start">
          <div className="order-2 flex min-w-0 flex-col gap-3 lg:order-1">
            <PayerCard payer={cabinet.payer} />
            <OrderItems
              items={cabinet.items}
              visibleItems={cabinet.visibleItems}
              filter={cabinet.filter}
              query={cabinet.query}
              onFilterChange={cabinet.setFilter}
              onQueryChange={cabinet.setQuery}
            />
            {cabinet.showShipping ? (
              <ShippingBatches batches={cabinet.batches} summary={cabinet.shippingSummary} />
            ) : null}
          </div>
          <div className="order-1 lg:sticky lg:top-6 lg:order-2 lg:self-start">
            <SummaryPanel
              copy={cabinet.copy}
              stage={cabinet.stage}
              matchedCount={cabinet.matchedCount}
              totalCount={cabinet.totalCount}
              formattedTotal={cabinet.formattedTotal}
              totalLabel={cabinet.totalLabel}
              totalNote={cabinet.totalNote}
              invoice={cabinet.invoice}
              canApprove={cabinet.canApprove}
              showInvoiceDownload={cabinet.showInvoiceDownload}
              invoicePendingNote={cabinet.invoicePendingNote}
              onApproveOffer={cabinet.approveOffer}
            />
          </div>
        </div>
      </main>
      <ScrollToTopButton />
    </div>
  );
}
