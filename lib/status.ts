import type { PaymentStatus, ProcessingStage } from "@/lib/types";

export const PROCESSING_STAGES: readonly ProcessingStage[] = [
  "accepted",
  "sourcing",
  "offer_ready",
  "invoice_issued",
  "shipped",
] as const;

export const PAYMENT_STATUSES: readonly PaymentStatus[] = [
  "unpaid",
  "checking",
  "paid",
] as const;

export const DEFAULT_STAGE: ProcessingStage = "sourcing";
export const DEFAULT_PAYMENT: PaymentStatus = "unpaid";

export const STAGE_LABELS: Record<ProcessingStage, string> = {
  accepted: "Принята в работу",
  sourcing: "Подбираем товары",
  offer_ready: "Предложение готово",
  invoice_issued: "Счёт выставлен",
  shipped: "Передана в отгрузку",
};

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Не оплачен",
  checking: "Оплата проверяется",
  paid: "Оплачен",
};

export interface StageCopy {
  title: string;
  now: string;
  actionRequired: boolean;
}

export const STAGE_COPY: Record<ProcessingStage, StageCopy> = {
  accepted: {
    title: "Заявка зарегистрирована",
    now: "Менеджер проверяет номенклатуру.",
    actionRequired: false,
  },
  sourcing: {
    title: "Идёт подбор товаров",
    now: "Подобраны 9 из 10 позиций. Одна позиция ждёт ответа поставщика.",
    actionRequired: false,
  },
  offer_ready: {
    title: "Предложение готово к проверке",
    now: "Все 10 позиций подобраны.",
    actionRequired: true,
  },
  invoice_issued: {
    title: "Счёт готов к оплате",
    now: "Счёт сформирован.",
    actionRequired: true,
  },
  shipped: {
    title: "Заказ передан в логистику",
    now: "Заказ передан в отгрузку.",
    actionRequired: false,
  },
};

export function stageIndex(stage: ProcessingStage): number {
  return PROCESSING_STAGES.indexOf(stage);
}

export function isStageComplete(current: ProcessingStage, candidate: ProcessingStage): boolean {
  return stageIndex(candidate) < stageIndex(current);
}

export function isStageCurrent(current: ProcessingStage, candidate: ProcessingStage): boolean {
  return current === candidate;
}

export function nextStage(stage: ProcessingStage): ProcessingStage | null {
  const index = stageIndex(stage);
  return PROCESSING_STAGES[index + 1] ?? null;
}

export function previousStage(stage: ProcessingStage): ProcessingStage | null {
  const index = stageIndex(stage);
  return index > 0 ? PROCESSING_STAGES[index - 1] : null;
}

export function canTransition(from: ProcessingStage, to: ProcessingStage): boolean {
  return nextStage(from) === to;
}

export function buyerCanAdvance(stage: ProcessingStage): boolean {
  return stage === "offer_ready";
}

export function invoiceIsPrimary(stage: ProcessingStage): boolean {
  return stage === "offer_ready" || stage === "invoice_issued" || stage === "shipped";
}

export function invoiceDownloadLabel(stage: ProcessingStage): string {
  if (stage === "accepted" || stage === "sourcing") {
    return "Скачать предварительный счёт PDF";
  }
  return "Скачать счёт PDF";
}

export function invoiceDownloadNote(stage: ProcessingStage): string {
  if (stage === "accepted" || stage === "sourcing") {
    return "Предварительный счёт покрывает 9 подобранных позиций.";
  }
  if (stage === "offer_ready") {
    return "Счёт будет выставлен после согласования состава.";
  }
  return "Счёт готов к оплате.";
}

export function showsSimulatedTenthItem(stage: ProcessingStage): boolean {
  return stage === "offer_ready" || stage === "invoice_issued" || stage === "shipped";
}

export function showsPrices(stage: ProcessingStage): boolean {
  return stage !== "accepted";
}

export function isPreliminaryTotal(stage: ProcessingStage): boolean {
  return stage === "accepted" || stage === "sourcing";
}

export function stageCopy(stage: ProcessingStage, payment: PaymentStatus): StageCopy {
  const base = STAGE_COPY[stage];
  if (stage !== "shipped" || payment === "paid") {
    return base;
  }

  if (payment === "checking") {
    return {
      ...base,
      now: "Заказ передан в отгрузку. Оплата сейчас проверяется.",
    };
  }

  return {
    ...base,
    now: "Заказ передан в отгрузку. Оплата ещё не поступила.",
  };
}

export function paymentTone(status: PaymentStatus): "neutral" | "wait" | "done" {
  if (status === "paid") {
    return "done";
  }
  if (status === "checking") {
    return "wait";
  }
  return "neutral";
}
