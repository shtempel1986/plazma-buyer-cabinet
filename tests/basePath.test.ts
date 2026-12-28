import { afterEach, describe, expect, it } from "vitest";
import { withBasePath } from "@/lib/basePath";

const ORIGINAL_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH;

afterEach(() => {
  if (ORIGINAL_BASE_PATH === undefined) {
    delete process.env.NEXT_PUBLIC_BASE_PATH;
    return;
  }
  process.env.NEXT_PUBLIC_BASE_PATH = ORIGINAL_BASE_PATH;
});

describe("префикс публичных файлов", () => {
  it("оставляет путь как есть без base path", () => {
    delete process.env.NEXT_PUBLIC_BASE_PATH;
    expect(withBasePath("/materials/invoice-demo.pdf")).toBe("/materials/invoice-demo.pdf");
  });

  it("добавляет base path GitHub Pages", () => {
    process.env.NEXT_PUBLIC_BASE_PATH = "/plazma-buyer-cabinet";
    expect(withBasePath("/materials/invoice-demo.pdf")).toBe(
      "/plazma-buyer-cabinet/materials/invoice-demo.pdf",
    );
  });
});
