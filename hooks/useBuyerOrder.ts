"use client";

import { useMemo, useState } from "react";
import { withBasePath } from "@/lib/basePath";
import { formatKopecks } from "@/lib/money";
import {
  countMatched,
  countPending,
  displayItemsForStage,
  displaySubtotalKopecks,
  filterDisplayItems,
  shippingBatches,
  shippingSummaryText,
} from "@/lib/order";
import {
  DEFAULT_PAYMENT,
  DEFAULT_STAGE,
  PAYMENT_LABELS,
  PAYMENT_STATUSES,
  PROCESSING_STAGES,
  STAGE_LABELS,
  buyerCanAdvance,
  invoiceDownloadLabel,
  invoiceDownloadNote,
  paymentTone,
  stageCopy,
  stageIndex,
} from "@/lib/status";
import type {
  ItemFilter,
  Order,
  PaymentStatus,
  ProcessingStage,
} from "@/lib/types";

export function useBuyerOrder(order: Order) {
  const [stage, setStage] = useState<ProcessingStage>(DEFAULT_STAGE);
  const [payment, setPayment] = useState<PaymentStatus>(DEFAULT_PAYMENT);
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [query, setQuery] = useState("");

  const items = useMemo(() => displayItemsForStage(order.items, stage), [order.items, stage]);
  const visibleItems = useMemo(
    () => filterDisplayItems(items, filter, query),
    [items, filter, query],
  );
  const matchedCount = countMatched(items);
  const pendingCount = countPending(items);
  const subtotalKopecks = displaySubtotalKopecks(items);
  const batches = useMemo(() => shippingBatches(items), [items]);
  const copy = stageCopy(stage, payment);
  const preliminary = stage === "accepted" || stage === "sourcing";

  function resetDemo() {
    setStage(DEFAULT_STAGE);
    setPayment(DEFAULT_PAYMENT);
    setFilter("all");
    setQuery("");
  }

  function approveOffer() {
    setStage("invoice_issued");
  }

  const totalNote =
    stage === "accepted"
      ? "Сумма появится после подбора товаров."
      : preliminary && pendingCount > 0
        ? `по ${matchedCount} из ${items.length} позиций, ${pendingCount} ещё в подборе — итог вырастет`
        : `по ${matchedCount} из ${items.length} позиций`;

  return {
    orderNumber: order.number,
    payer: order.payer,
    invoice: {
      number: order.invoice.number,
      url: withBasePath(order.invoice.url),
      downloadName: `invoice-${order.invoice.number}.pdf`,
      downloadLabel: invoiceDownloadLabel(stage),
      note: invoiceDownloadNote(stage),
    },
    stage,
    payment,
    filter,
    query,
    items,
    visibleItems,
    matchedCount,
    pendingCount,
    totalCount: items.length,
    subtotalKopecks,
    formattedTotal: stage === "accepted" ? "Ожидает оценки" : formatKopecks(subtotalKopecks),
    totalLabel: preliminary ? "Предварительный итог" : "Итог",
    totalNote,
    copy,
    canApprove: buyerCanAdvance(stage),
    showInvoiceDownload: stage !== "accepted",
    invoicePendingNote: "Счёт сформируется после подбора позиций.",
    showShipping: stage === "shipped",
    batches,
    shippingSummary: shippingSummaryText(batches),
    stageLabel: STAGE_LABELS[stage],
    paymentLabel: PAYMENT_LABELS[payment],
    paymentTone: paymentTone(payment),
    demoStageLabel: `Демо-режим: Этап ${stageIndex(stage) + 1}/5 ▾`,
    stageOptions: PROCESSING_STAGES.map((id, index) => ({
      id,
      label: `${index + 1}. ${STAGE_LABELS[id]}`,
    })),
    paymentOptions: PAYMENT_STATUSES.map((id) => ({
      id,
      label: PAYMENT_LABELS[id],
    })),
    stepperSteps: PROCESSING_STAGES.map((id, index) => ({
      id,
      index: index + 1,
      label: STAGE_LABELS[id],
      complete: index < stageIndex(stage),
      current: id === stage,
    })),
    setStage,
    setPayment,
    setFilter,
    setQuery,
    resetDemo,
    approveOffer,
  };
}
