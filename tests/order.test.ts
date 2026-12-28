import { describe, expect, it } from "vitest";
import orderJson from "@/data/order.json";
import { formatKopecks } from "@/lib/money";
import {
  SIMULATED_ITEM_10,
  assertOrderIntegrity,
  countMatched,
  countPending,
  displayItemsForStage,
  compactShippingEta,
  displaySubtotalKopecks,
  evaluatedSubtotalKopecks,
  filterDisplayItems,
} from "@/lib/order";
import type { Order } from "@/lib/types";

const order = orderJson as Order;

describe("учебная заявка", () => {
  it("содержит 10 позиций, 9 подобранных и итог 13178600 копеек", () => {
    expect(order.number).toBe("853933");
    expect(order.items).toHaveLength(10);
    expect(countMatched(order.items)).toBe(9);
    expect(countPending(order.items)).toBe(1);
    expect(evaluatedSubtotalKopecks(order.items)).toBe(13_178_600);
    expect(formatKopecks(evaluatedSubtotalKopecks(order.items))).toBe("131 786 ₽");
    expect(order.totalKopecks).toBe(13_178_600);
    assertOrderIntegrity(order);
  });

  it("оставляет десятую позицию без цены и без нулевой суммы", () => {
    const pending = order.items.find((item) => item.id === 10);
    expect(pending).toMatchObject({
      clientName: "Тройник DN160/110 45°",
      quantity: 4,
      unit: "шт.",
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: "pending",
    });
    expect(pending?.lineTotalKopecks).not.toBe(0);
    expect(pending?.unitPriceKopecks).not.toBe(0);
  });

  it("в исходном состоянии показывает предварительный итог только по 9 позициям", () => {
    const items = displayItemsForStage(order.items, "sourcing");
    expect(countMatched(items)).toBe(9);
    expect(countPending(items)).toBe(1);
    expect(displaySubtotalKopecks(items)).toBe(13_178_600);
    expect(items[9]?.status).toBe("pending");
    expect(items[9]?.unitPriceKopecks).toBeNull();
  });

  it("в состоянии полного подбора показывает 10-ю позицию как подобранную", () => {
    const items = displayItemsForStage(order.items, "offer_ready");
    const tenth = items[9];
    expect(countMatched(items)).toBe(10);
    expect(tenth?.simulated).toBe(true);
    expect(tenth?.supplierSku).toBe(SIMULATED_ITEM_10.supplierSku);
    expect(tenth?.lineTotalKopecks).toBe(SIMULATED_ITEM_10.unitPriceKopecks * 4);
    expect(displaySubtotalKopecks(items)).toBe(
      13_178_600 + SIMULATED_ITEM_10.unitPriceKopecks * 4,
    );
  });

  it("ищет позиции по названию покупателя и артикулу поставщика", () => {
    const items = displayItemsForStage(order.items, "sourcing");
    expect(filterDisplayItems(items, "all", "тройник dn160")).toHaveLength(1);
    expect(filterDisplayItems(items, "matched", "DEMO-008")).toHaveLength(1);
    expect(filterDisplayItems(items, "pending", "")).toHaveLength(1);
  });

  it("коротко показывает сроки отгрузки для таблицы", () => {
    expect(compactShippingEta("2-3 рабочих дня после оплаты")).toBe("2–3 раб. дня");
    expect(compactShippingEta("5-7 рабочих дней после оплаты")).toBe("5–7 раб. дней");
    expect(compactShippingEta(null)).toBe("Срок после подбора");
  });
});
