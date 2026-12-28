const RUBLE_SIGN = "₽";

function assertIntegerKopecks(kopecks: number): void {
  if (!Number.isInteger(kopecks)) {
    throw new Error("Денежная сумма должна быть целым числом копеек");
  }
}

function groupThousands(value: number): string {
  const digits = String(value);
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Форматирует сумму из копеек в рубли без операций с плавающей точкой. */
export function formatKopecks(kopecks: number): string {
  assertIntegerKopecks(kopecks);

  const sign = kopecks < 0 ? "−" : "";
  const absolute = Math.abs(kopecks);
  const rubles = Math.trunc(absolute / 100);
  const remainder = absolute % 100;
  const grouped = groupThousands(rubles);

  if (remainder === 0) {
    return `${sign}${grouped} ${RUBLE_SIGN}`;
  }

  return `${sign}${grouped},${String(remainder).padStart(2, "0")} ${RUBLE_SIGN}`;
}

export function multiplyKopecks(unitPriceKopecks: number, quantity: number): number {
  assertIntegerKopecks(unitPriceKopecks);
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new Error("Количество должно быть неотрицательным целым числом");
  }
  return unitPriceKopecks * quantity;
}

export function sumKopecks(values: readonly number[]): number {
  return values.reduce((total, value) => {
    assertIntegerKopecks(value);
    return total + value;
  }, 0);
}
