"use client";

import { useId, useState, type ReactNode } from "react";

export default function FaqAccordionItem({ question, children }: { question: string; children: ReactNode }) {
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-body font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {question}
        <span aria-hidden="true" className="relative block h-3.5 w-3.5 shrink-0 text-muted">
          <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
          <span className="accordion-icon absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current [--accordion-icon-open-angle:90deg]" />
        </span>
      </button>

      <div id={panelId} className="accordion-panel" data-open={isOpen ? "" : undefined} inert={!isOpen}>
        <div className="accordion-panel-inner">{children}</div>
      </div>
    </div>
  );
}
