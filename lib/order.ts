import { multiplyKopecks, sumKopecks } from "@/lib/money";
import type { DisplayItem, ItemFilter, Order, OrderItem, ShippingBatch } from "@/lib/types";

/**
 * Демо-подбор 10-й позиции. В исходных данных она ожидает поставщика.
 * Цена и артикул нужны только чтобы показать интерфейс после полного подбора.
 */
export const SIMULATED_ITEM_10 = {
  supplierName: "Тройник ПВХ переходной для наружной канализации DN160/110, 45°",
  supplierSku: "DEMO-010",
  unitPriceKopecks: 248_000,
  shippingEta: "5-7 рабочих дней после оплаты",
} as const;

export function isMatched(item: { status: string }): boolean {
  return item.status === "matched";
}

export function isPending(item: { status: string }): boolean {
  return item.status !== "matched";
}

export function countMatched(items: readonly { status: string }[]): number {
  return items.filter(isMatched).length;
}

export function countPending(items: readonly { status: string }[]): number {
  return items.filter(isPending).length;
}

export function evaluatedSubtotalKopecks(
  items: readonly Pick<OrderItem, "id" | "quantity" | "unitPriceKopecks" | "lineTotalKopecks" | "status">[],
): number {
  return sumKopecks(
    items
      .filter(
        (item) =>
          item.status === "matched" &&
          item.lineTotalKopecks !== null &&
          item.unitPriceKopecks !== null,
      )
      .map((item) => {
        const expected = multiplyKopecks(item.unitPriceKopecks as number, item.quantity);
        if (expected !== item.lineTotalKopecks) {
          throw new Error(`Сумма позиции ${item.id} не совпадает с ценой и количеством`);
        }
        return item.lineTotalKopecks as number;
      }),
  );
}

export function displaySubtotalKopecks(items: readonly DisplayItem[]): number {
  return evaluatedSubtotalKopecks(
    items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      unitPriceKopecks: item.unitPriceKopecks,
      lineTotalKopecks: item.lineTotalKopecks,
      status: item.status === "matched" ? "matched" : "pending",
    })),
  );
}

export function pendingItemLabel(item: OrderItem): string {
  return `${item.clientName}, ${item.quantity} ${item.unit}`;
}

export function formatShippingEta(eta: string | null): string {
  if (!eta) {
    return "Срок после подбора";
  }
  return eta.replace(/(\d)-(\d)/g, "$1–$2");
}

export function shortShippingEta(eta: string | null): string {
  if (!eta) {
    return "Срок после подбора";
  }
  const match = eta.match(/(\d)\s*[-–]\s*(\d)\s*рабоч/);
  if (!match) {
    return formatShippingEta(eta);
  }
  return `${match[1]}–${match[2]} рабочих дня`;
}

export function compactShippingEta(eta: string | null): string {
  if (!eta) {
    return "Срок после подбора";
  }
  const match = eta.match(/(\d)\s*[-–]\s*(\d)\s*рабоч\S*\s+(дня|дней)/);
  if (!match) {
    return formatShippingEta(eta);
  }
  return `${match[1]}–${match[2]} раб. ${match[3]}`;
}

export function applySimulatedMatch(item: OrderItem): DisplayItem {
  if (item.id !== 10 || item.status !== "pending") {
    return toDisplayItem(item, false);
  }

  const lineTotalKopecks = multiplyKopecks(
    SIMULATED_ITEM_10.unitPriceKopecks,
    item.quantity,
  );

  return {
    id: item.id,
    clientName: item.clientName,
    supplierName: SIMULATED_ITEM_10.supplierName,
    supplierSku: SIMULATED_ITEM_10.supplierSku,
    quantity: item.quantity,
    unit: item.unit,
    unitPriceKopecks: SIMULATED_ITEM_10.unitPriceKopecks,
    lineTotalKopecks,
    shippingEta: SIMULATED_ITEM_10.shippingEta,
    status: "matched",
    simulated: true,
  };
}

export function toDisplayItem(item: OrderItem, reviewing: boolean): DisplayItem {
  if (reviewing) {
    return {
      id: item.id,
      clientName: item.clientName,
      supplierName: null,
      supplierSku: null,
      quantity: item.quantity,
      unit: item.unit,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: "reviewing",
      simulated: false,
    };
  }

  return {
    id: item.id,
    clientName: item.clientName,
    supplierName: item.supplierName,
    supplierSku: item.supplierSku,
    quantity: item.quantity,
    unit: item.unit,
    unitPriceKopecks: item.unitPriceKopecks,
    lineTotalKopecks: item.lineTotalKopecks,
    shippingEta: item.shippingEta,
    status: item.status,
    simulated: false,
  };
}

export function displayItemsForStage(
  items: readonly OrderItem[],
  stage: "accepted" | "sourcing" | "offer_ready" | "invoice_issued" | "shipped",
): DisplayItem[] {
  if (stage === "accepted") {
    return items.map((item) => toDisplayItem(item, true));
  }

  if (stage === "sourcing") {
    return items.map((item) => toDisplayItem(item, false));
  }

  return items.map((item) =>
    item.status === "pending" ? applySimulatedMatch(item) : toDisplayItem(item, false),
  );
}

export function filterDisplayItems(
  items: readonly DisplayItem[],
  filter: ItemFilter,
  query: string,
): DisplayItem[] {
  const normalized = query.trim().toLocaleLowerCase("ru-RU");

  return items.filter((item) => {
    if (filter === "matched" && item.status !== "matched") {
      return false;
    }
    if (filter === "pending" && item.status === "matched") {
      return false;
    }

    if (!normalized) {
      return true;
    }

    const haystack = [item.clientName, item.supplierName ?? "", item.supplierSku ?? ""]
      .join(" ")
      .toLocaleLowerCase("ru-RU");

    return haystack.includes(normalized);
  });
}

export function shippingBatches(items: readonly DisplayItem[]): ShippingBatch[] {
  const groups = new Map<string, DisplayItem[]>();

  for (const item of items) {
    if (item.status !== "matched" || !item.shippingEta) {
      continue;
    }
    const current = groups.get(item.shippingEta) ?? [];
    current.push(item);
    groups.set(item.shippingEta, current);
  }

  return [...groups.entries()].map(([etaRaw, grouped]) => ({
    etaRaw,
    etaLabel: shortShippingEta(etaRaw),
    items: grouped,
  }));
}

export function shippingSummaryText(batches: readonly ShippingBatch[]): string {
  return batches
    .map((batch) => {
      const names = batch.items
        .map((item) => `${item.clientName} — ${item.quantity} ${item.unit}`)
        .join("; ");
      return `${batch.etaLabel}: ${names}`;
    })
    .join("\n");
}

export function assertOrderIntegrity(order: Order): void {
  if (order.items.length !== order.totalCount) {
    throw new Error("Число позиций не совпадает с totalCount");
  }
  if (countMatched(order.items) !== order.processedCount) {
    throw new Error("Число подобранных позиций не совпадает с processedCount");
  }
  const subtotal = evaluatedSubtotalKopecks(order.items);
  if (subtotal !== order.totalKopecks) {
    throw new Error("Итог заявки не совпадает с суммой оценённых позиций");
  }
}
