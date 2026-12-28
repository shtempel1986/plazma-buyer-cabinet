"use client";

import { formatKopecks } from "@/lib/money";
import { compactShippingEta } from "@/lib/order";
import type { DisplayItem, ItemFilter } from "@/lib/types";

interface OrderItemsProps {
  items: DisplayItem[];
  visibleItems: DisplayItem[];
  filter: ItemFilter;
  query: string;
  onFilterChange: (filter: ItemFilter) => void;
  onQueryChange: (query: string) => void;
}

function statusLabel(item: DisplayItem): string {
  if (item.status === "reviewing") {
    return "На проверке";
  }
  if (item.status === "pending") {
    return "Ожидает подбора";
  }
  return "Подобрано";
}

function StatusBadge({ item }: { item: DisplayItem }) {
  const pending = item.status !== "matched";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        pending
          ? "bg-[var(--sand)] text-[var(--sand-ink)]"
          : "bg-[var(--ok-soft)] text-[var(--ok)]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${pending ? "bg-[var(--sand-ink)]" : "bg-[var(--ok)]"}`}
      />
      {statusLabel(item)}
    </span>
  );
}

function pendingPriceCopy(item: DisplayItem): { price: string; eta: string } {
  if (item.status === "reviewing") {
    return {
      price: "Цена появится после подбора",
      eta: "Срок появится после подбора",
    };
  }
  return {
    price: "Цена уточняется у поставщика",
    eta: "Срок после подбора",
  };
}

function SupplierCell({
  item,
  showBadge = true,
}: {
  item: DisplayItem;
  showBadge?: boolean;
}) {
  if (item.status === "matched" && item.supplierName) {
    return (
      <div>
        <p className="text-sm leading-5 break-words text-[var(--ink)]">{item.supplierName}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {item.supplierSku ? (
            <span className="rounded bg-[var(--paper)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink-soft)]">
              {item.supplierSku}
            </span>
          ) : null}
          {showBadge ? <StatusBadge item={item} /> : null}
        </div>
      </div>
    );
  }

  return (
    <div>
      {showBadge ? <StatusBadge item={item} /> : null}
      <p className={`${showBadge ? "mt-1" : ""} text-xs leading-5 text-[var(--ink-soft)]`}>
        {item.status === "reviewing"
          ? "Менеджер сверяет номенклатуру"
          : "Уточняем наличие и цену у поставщика"}
      </p>
    </div>
  );
}

function PriceBlock({ item }: { item: DisplayItem }) {
  if (item.status !== "matched" || item.unitPriceKopecks === null || item.lineTotalKopecks === null) {
    const copy = pendingPriceCopy(item);
    return (
      <div className="text-xs leading-5 text-[var(--ink-soft)]">
        <p>{copy.price}</p>
        <p>{copy.eta}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 text-xs">
      <div>
        <p className="text-[var(--ink-soft)]">Кол-во</p>
        <p className="font-medium tabular-nums text-[var(--ink)]">
          {item.quantity} {item.unit}
        </p>
      </div>
      <div>
        <p className="text-[var(--ink-soft)]">Цена</p>
        <p className="font-medium tabular-nums text-[var(--ink)]">
          {formatKopecks(item.unitPriceKopecks)}
        </p>
      </div>
      <div>
        <p className="text-[var(--ink-soft)]">Сумма</p>
        <p className="font-semibold tabular-nums text-[var(--ink)]">
          {formatKopecks(item.lineTotalKopecks)}
        </p>
      </div>
      <div>
        <p className="text-[var(--ink-soft)]">Отгрузка</p>
        <p className="font-medium text-[var(--ink)]">{compactShippingEta(item.shippingEta)}</p>
        <p className="text-[var(--ink-soft)]">после оплаты</p>
      </div>
    </div>
  );
}

export function OrderItems({
  items,
  visibleItems,
  filter,
  query,
  onFilterChange,
  onQueryChange,
}: OrderItemsProps) {
  const matchedCount = items.filter((item) => item.status === "matched").length;
  const pendingCount = items.length - matchedCount;

  const tabs: { id: ItemFilter; label: string }[] = [
    { id: "all", label: `Все (${items.length})` },
    { id: "matched", label: `Подобрано (${matchedCount})` },
    { id: "pending", label: `Ожидают подбора (${pendingCount})` },
  ];

  return (
    <section className="rounded-lg border border-[var(--line)] bg-white p-3 sm:p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Товарные позиции</h2>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1">
            {tabs.map((tab) => {
              const active = tab.id === filter;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onFilterChange(tab.id)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-strong)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <label className="block w-full sm:w-56">
            <span className="sr-only">Поиск по названию или артикулу</span>
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Поиск по названию или артикулу"
              className="h-8 w-full rounded-md border border-[var(--line)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] outline-none ring-[var(--accent)] placeholder:text-[var(--ink-soft)] focus:bg-white focus:ring-2"
            />
          </label>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <p className="mt-3 rounded-md bg-[var(--paper)] px-3 py-4 text-sm text-[var(--ink-soft)]">
          По этому запросу позиций нет. Измените фильтр или поисковую строку.
        </p>
      ) : (
        <>
          <div className="mt-3 hidden overflow-x-auto rounded-md border border-[var(--line)] lg:block">
            <table className="w-full min-w-[46rem] table-fixed border-collapse text-left">
              <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[0.04em] text-[var(--ink-soft)]">
                <tr>
                  <th className="w-8 px-1.5 py-2 font-semibold">№</th>
                  <th className="px-1.5 py-2 font-semibold">Позиция в вашей заявке</th>
                  <th className="w-6 px-0 py-2 font-semibold">
                    <span className="sr-only">Связь</span>
                  </th>
                  <th className="px-1.5 py-2 font-semibold">Подобранный товар поставщика</th>
                  <th className="w-[4.5rem] whitespace-nowrap px-1.5 py-2 text-right font-semibold">Кол-во</th>
                  <th className="w-[6.75rem] whitespace-nowrap px-1.5 py-2 text-right font-semibold">Цена</th>
                  <th className="w-[6.25rem] whitespace-nowrap px-1.5 py-2 text-right font-semibold">Сумма</th>
                  <th className="w-[6.25rem] whitespace-nowrap px-1.5 py-2 font-semibold">Отгрузка</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => (
                  <tr key={item.id} className="border-t border-[var(--line)] align-top">
                    <td className="px-1.5 py-2.5 text-xs tabular-nums text-[var(--ink-soft)]">
                      {item.id}
                    </td>
                    <td className="px-1.5 py-2.5 text-sm font-medium leading-5 break-words text-[var(--ink)]">
                      {item.clientName}
                    </td>
                    <td className="px-0 py-2.5 text-center text-sm text-[var(--ink-soft)]">→</td>
                    <td className="px-1.5 py-2.5">
                      <SupplierCell item={item} />
                    </td>
                    <td className="whitespace-nowrap px-1.5 py-2.5 text-right text-sm tabular-nums text-[var(--ink)]">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-1.5 py-2.5 text-right text-sm leading-5 break-words tabular-nums text-[var(--ink)]">
                      {item.status === "matched" && item.unitPriceKopecks !== null
                        ? formatKopecks(item.unitPriceKopecks)
                        : pendingPriceCopy(item).price}
                    </td>
                    <td className="px-1.5 py-2.5 text-right text-sm font-semibold leading-5 break-words tabular-nums text-[var(--ink)]">
                      {item.status === "matched" && item.lineTotalKopecks !== null
                        ? formatKopecks(item.lineTotalKopecks)
                        : "Сумма уточняется"}
                    </td>
                    <td className="px-1.5 py-2.5 text-xs leading-5 text-[var(--ink)]">
                      {item.status === "matched" ? (
                        <>
                          <p className="whitespace-nowrap">{compactShippingEta(item.shippingEta)}</p>
                          <p className="text-[var(--ink-soft)]">после оплаты</p>
                        </>
                      ) : (
                        pendingPriceCopy(item).eta
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 grid gap-2 lg:hidden">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="rounded-md border border-[var(--line)] bg-[var(--paper)] p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                    Позиция {item.id}
                  </p>
                  <StatusBadge item={item} />
                </div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--ink-soft)]">
                  Запросили
                </p>
                <p className="text-sm font-medium leading-5 text-[var(--ink)]">{item.clientName}</p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.08em] text-[var(--ink-soft)]">
                  → Подобрали
                </p>
                <SupplierCell item={item} showBadge={false} />
                <div className="mt-2 border-t border-[var(--line)] pt-2">
                  {item.status === "matched" ? (
                    <PriceBlock item={item} />
                  ) : (
                    <>
                      <p className="text-xs tabular-nums text-[var(--ink)]">
                        {item.quantity} {item.unit}
                      </p>
                      <div className="mt-1">
                        <PriceBlock item={item} />
                      </div>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
