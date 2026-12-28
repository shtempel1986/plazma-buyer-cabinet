import { describe, expect, it } from "vitest";
import { formatKopecks, multiplyKopecks, sumKopecks } from "@/lib/money";

describe("formatKopecks", () => {
  it("форматирует учебный итог 13178600 копеек как 131 786 ₽", () => {
    expect(formatKopecks(13_178_600)).toBe("131 786 ₽");
  });

  it("сохраняет копейки, если сумма не круглая", () => {
    expect(formatKopecks(203_800)).toBe("2 038 ₽");
    expect(formatKopecks(203_850)).toBe("2 038,50 ₽");
  });

  it("не использует числа с плавающей точкой при умножении и сложении", () => {
    expect(multiplyKopecks(90_500, 32)).toBe(2_896_000);
    expect(sumKopecks([1_630_400, 2_896_000])).toBe(4_526_400);
  });

  it("отклоняет нецелые копейки", () => {
    expect(() => formatKopecks(10.5)).toThrow(/копеек/);
  });
});
