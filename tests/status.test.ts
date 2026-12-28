import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAYMENT,
  DEFAULT_STAGE,
  STAGE_COPY,
  STAGE_LABELS,
  buyerCanAdvance,
  canTransition,
  invoiceDownloadLabel,
  invoiceDownloadNote,
  invoiceIsPrimary,
  isPreliminaryTotal,
  nextStage,
  showsSimulatedTenthItem,
  stageCopy,
} from "@/lib/status";

describe("статусы обработки заявки", () => {
  it("стартует с подбора товаров и неоплаченного счёта", () => {
    expect(DEFAULT_STAGE).toBe("sourcing");
    expect(DEFAULT_PAYMENT).toBe("unpaid");
    expect(STAGE_LABELS.sourcing).toBe("Подбираем товары");
  });

  it("ведёт покупателя по пяти этапам без смешения с оплатой", () => {
    expect(nextStage("accepted")).toBe("sourcing");
    expect(nextStage("sourcing")).toBe("offer_ready");
    expect(nextStage("offer_ready")).toBe("invoice_issued");
    expect(nextStage("invoice_issued")).toBe("shipped");
    expect(nextStage("shipped")).toBeNull();
    expect(canTransition("sourcing", "offer_ready")).toBe(true);
    expect(canTransition("sourcing", "shipped")).toBe(false);
  });

  it("требует действие покупателя только на согласовании и оплате", () => {
    expect(STAGE_COPY.accepted.actionRequired).toBe(false);
    expect(STAGE_COPY.sourcing.actionRequired).toBe(false);
    expect(STAGE_COPY.offer_ready.actionRequired).toBe(true);
    expect(STAGE_COPY.invoice_issued.actionRequired).toBe(true);
    expect(STAGE_COPY.shipped.actionRequired).toBe(false);
    expect(buyerCanAdvance("offer_ready")).toBe(true);
    expect(buyerCanAdvance("invoice_issued")).toBe(false);
  });

  it("отделяет предварительный итог от зафиксированного предложения", () => {
    expect(isPreliminaryTotal("sourcing")).toBe(true);
    expect(isPreliminaryTotal("offer_ready")).toBe(false);
    expect(showsSimulatedTenthItem("sourcing")).toBe(false);
    expect(showsSimulatedTenthItem("offer_ready")).toBe(true);
    expect(invoiceIsPrimary("invoice_issued")).toBe(true);
    expect(invoiceDownloadLabel("sourcing")).toBe("Скачать предварительный счёт PDF");
    expect(invoiceDownloadLabel("invoice_issued")).toBe("Скачать счёт PDF");
    expect(invoiceDownloadLabel("shipped")).toBe("Скачать счёт PDF");
    expect(invoiceDownloadNote("sourcing")).toBe(
      "Предварительный счёт покрывает 9 подобранных позиций.",
    );
    expect(invoiceDownloadNote("accepted")).toBe(
      "Предварительный счёт покрывает 9 подобранных позиций.",
    );
    expect(invoiceDownloadNote("invoice_issued")).toBe("Счёт готов к оплате.");
  });

  it("держит в карточке статуса одну короткую фразу на этап", () => {
    expect(STAGE_COPY.sourcing.now).toBe(
      "Подобраны 9 из 10 позиций. Одна позиция ждёт ответа поставщика.",
    );
    expect(STAGE_COPY.invoice_issued.now).toBe("Счёт сформирован.");
    expect(STAGE_COPY.accepted.now).not.toContain("действий");
    expect(STAGE_COPY.offer_ready.now).not.toContain("проверьте");
    expect(STAGE_COPY.shipped.now).not.toContain("действий");
  });

  it("не утверждает, что оплата подтверждена, пока статус оплаты другой", () => {
    expect(stageCopy("shipped", "paid").now).toContain("передан в отгрузку");
    expect(stageCopy("shipped", "unpaid").now).toContain("Оплата ещё не поступила");
    expect(stageCopy("shipped", "checking").now).toContain("Оплата сейчас проверяется");
  });
});
