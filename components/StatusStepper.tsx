"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

interface StepperStep {
  id: string;
  index: number;
  label: string;
  complete: boolean;
  current: boolean;
}

interface StatusStepperProps {
  steps: StepperStep[];
}

const SCROLL_EDGE_PX = 2;
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "left" ? <path d="M10 3.5 5.5 8 10 12.5" /> : <path d="M6 3.5 10.5 8 6 12.5" />}
    </svg>
  );
}

export function StatusStepper({ steps }: StatusStepperProps) {
  const scrollerRef = useRef<HTMLOListElement>(null);
  const currentStepId = steps.find((step) => step.current)?.id;
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const overflow = maxScroll > SCROLL_EDGE_PX;
    setCanScrollLeft(overflow && scroller.scrollLeft > SCROLL_EDGE_PX);
    setCanScrollRight(overflow && scroller.scrollLeft < maxScroll - SCROLL_EDGE_PX);
  }, []);

  const scrollCurrentIntoView = useCallback((behavior: ScrollBehavior = "smooth") => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    const current = scroller.querySelector<HTMLElement>("[data-current-step='true']");
    if (!current) {
      return;
    }

    const scrollerRect = scroller.getBoundingClientRect();
    const currentRect = current.getBoundingClientRect();
    const padding = 8;

    if (currentRect.left < scrollerRect.left + padding) {
      scroller.scrollBy({
        left: currentRect.left - scrollerRect.left - padding,
        behavior,
      });
    } else if (currentRect.right > scrollerRect.right - padding) {
      scroller.scrollBy({
        left: currentRect.right - scrollerRect.right + padding,
        behavior,
      });
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    updateScrollState();
    scrollCurrentIntoView("auto");

    const onScroll = () => updateScrollState();
    scroller.addEventListener("scroll", onScroll, { passive: true });

    const observer = new ResizeObserver(() => {
      updateScrollState();
    });
    observer.observe(scroller);
    for (const child of scroller.children) {
      observer.observe(child);
    }

    window.addEventListener("resize", updateScrollState);

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      observer.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [scrollCurrentIntoView, steps, updateScrollState]);

  function scrollByDirection(direction: -1 | 1) {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    const amount = Math.max(Math.round(scroller.clientWidth * 0.72), 128);
    scroller.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  const showScrollButtons = canScrollLeft || canScrollRight;

  useIsomorphicLayoutEffect(() => {
    scrollCurrentIntoView("auto");
  }, [showScrollButtons, currentStepId, scrollCurrentIntoView]);

  return (
    <div className="flex items-center gap-1">
      {showScrollButtons ? (
        <button
          type="button"
          aria-label="Прокрутить этапы влево"
          aria-controls="status-stepper-track"
          disabled={!canScrollLeft}
          onClick={() => scrollByDirection(-1)}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-white text-[var(--ink)] transition hover:border-[var(--ink)] disabled:pointer-events-none disabled:opacity-35"
        >
          <ChevronIcon direction="left" />
        </button>
      ) : null}
      <ol
        id="status-stepper-track"
        ref={scrollerRef}
        className="flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-lg border border-[var(--line)] bg-white p-1"
      >
        {steps.map((step) => (
          <li
            key={step.id}
            data-current-step={step.current ? "true" : undefined}
            aria-current={step.current ? "step" : undefined}
            className={`flex min-w-[9.5rem] flex-1 items-center gap-2 rounded-md px-2.5 py-1.5 ${
              step.current
                ? "bg-[var(--accent-soft)] text-[var(--ink)]"
                : step.complete
                  ? "text-[var(--ink)]"
                  : "text-[var(--ink-soft)]"
            }`}
          >
            <span
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                step.current
                  ? "bg-[var(--accent)] text-white"
                  : step.complete
                    ? "bg-[var(--ok-soft)] text-[var(--ok)]"
                    : "bg-[var(--paper)] text-[var(--ink-soft)]"
              }`}
            >
              {step.index}
            </span>
            <span className="whitespace-nowrap text-xs font-medium">{step.label}</span>
          </li>
        ))}
      </ol>
      {showScrollButtons ? (
        <button
          type="button"
          aria-label="Прокрутить этапы вправо"
          aria-controls="status-stepper-track"
          disabled={!canScrollRight}
          onClick={() => scrollByDirection(1)}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--line)] bg-white text-[var(--ink)] transition hover:border-[var(--ink)] disabled:pointer-events-none disabled:opacity-35"
        >
          <ChevronIcon direction="right" />
        </button>
      ) : null}
    </div>
  );
}
