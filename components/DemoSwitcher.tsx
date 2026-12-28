"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PaymentStatus, ProcessingStage } from "@/lib/types";

interface DemoOption<T extends string> {
  id: T;
  label: string;
}

interface DemoSwitcherProps {
  buttonLabel: string;
  stage: ProcessingStage;
  payment: PaymentStatus;
  stageOptions: DemoOption<ProcessingStage>[];
  paymentOptions: DemoOption<PaymentStatus>[];
  onStageChange: (stage: ProcessingStage) => void;
  onPaymentChange: (payment: PaymentStatus) => void;
  onReset: () => void;
}

interface AnchorBox {
  top: number;
  left: number;
  width: number;
  height: number;
  stuck: boolean;
  viewportWidth: number;
  viewportHeight: number;
}

const STICKY_TOP_PX = 8;
const PANEL_GAP_PX = 8;
const VIEWPORT_PAD_PX = 16;
const PANEL_MAX_WIDTH_PX = 352;

const BUTTON_CLASS =
  "inline-flex h-8 items-center rounded-md border border-[var(--line)] bg-white px-2.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]";

function boxesClose(prev: AnchorBox, next: AnchorBox): boolean {
  return (
    Math.abs(prev.top - next.top) < 0.5 &&
    Math.abs(prev.left - next.left) < 0.5 &&
    Math.abs(prev.width - next.width) < 0.5 &&
    Math.abs(prev.height - next.height) < 0.5 &&
    prev.stuck === next.stuck &&
    prev.viewportWidth === next.viewportWidth &&
    prev.viewportHeight === next.viewportHeight
  );
}

function panelPlacement(box: AnchorBox): {
  left: number;
  width: number;
  maxHeight: number;
} {
  const width = Math.min(PANEL_MAX_WIDTH_PX, Math.max(0, box.viewportWidth - VIEWPORT_PAD_PX * 2));
  const desiredAbsLeft = box.left + box.width - width;
  const maxAbsLeft = box.viewportWidth - VIEWPORT_PAD_PX - width;
  const absLeft = Math.min(
    Math.max(desiredAbsLeft, VIEWPORT_PAD_PX),
    Math.max(VIEWPORT_PAD_PX, maxAbsLeft),
  );
  const panelTop = box.top + box.height + PANEL_GAP_PX;
  const maxHeight = Math.max(160, box.viewportHeight - panelTop - VIEWPORT_PAD_PX);

  return {
    left: absLeft - box.left,
    width,
    maxHeight,
  };
}

export function DemoSwitcher({
  buttonLabel,
  stage,
  payment,
  stageOptions,
  paymentOptions,
  onStageChange,
  onPaymentChange,
  onReset,
}: DemoSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<AnchorBox | null>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) {
      return;
    }

    function place() {
      const node = anchorRef.current;
      if (!node) {
        return;
      }

      const rect = node.getBoundingClientRect();
      const next: AnchorBox = {
        top: Math.max(STICKY_TOP_PX, rect.top),
        left: rect.left,
        width: rect.width,
        height: rect.height,
        stuck: rect.top < STICKY_TOP_PX - 0.5,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      };

      setBox((prev) => (prev && boxesClose(prev, next) ? prev : next));
    }

    place();
    const observer = new ResizeObserver(place);
    observer.observe(anchor);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    void document.fonts?.ready.then(place);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const panel = box ? panelPlacement(box) : null;

  const overlay =
    box && panel
      ? createPortal(
          <div
            ref={rootRef}
            className="fixed z-[80]"
            style={{ top: box.top, left: box.left }}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-haspopup="dialog"
              onClick={() => setOpen((value) => !value)}
              className={`${BUTTON_CLASS} ${box.stuck ? "shadow-md" : ""}`}
            >
              {buttonLabel}
            </button>

            {open ? (
              <div
                role="dialog"
                aria-label="Демо-переключатель состояний"
                className="absolute top-full z-[80] mt-2 overflow-y-auto rounded-lg border border-[var(--line)] bg-white p-3 shadow-lg"
                style={{
                  left: panel.left,
                  width: panel.width,
                  maxHeight: panel.maxHeight,
                }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                  Демо-переключатель состояний
                </p>

                <p className="mt-2 text-xs text-[var(--ink-soft)]">Обработка заявки</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {stageOptions.map((option) => {
                    const active = option.id === stage;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onStageChange(option.id)}
                        aria-pressed={active}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? "bg-[var(--ink)] text-white"
                            : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-strong)]"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 text-xs text-[var(--ink-soft)]">Статус оплаты</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {paymentOptions.map((option) => {
                    const active = option.id === payment;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onPaymentChange(option.id)}
                        aria-pressed={active}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-strong)]"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setOpen(false);
                  }}
                  className="mt-3 h-8 w-full rounded-md border border-[var(--line-strong)] bg-white text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]"
                >
                  Сбросить
                </button>
              </div>
            ) : null}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div
        ref={anchorRef}
        aria-hidden={box ? true : undefined}
        className={`w-fit ${box ? "pointer-events-none invisible" : ""}`}
      >
        <button
          type="button"
          tabIndex={box ? -1 : 0}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((value) => !value)}
          className={BUTTON_CLASS}
        >
          {buttonLabel}
        </button>
      </div>
      {overlay}
    </>
  );
}
