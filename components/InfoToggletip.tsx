"use client";

import { HelpCircle, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

interface InfoToggletipProps {
  label: string;
  title?: string;
  children: React.ReactNode;
}

export default function InfoToggletip({ label, title, children }: InfoToggletipProps) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const containerRef = useRef<HTMLSpanElement>(null);

  // Reset transient overlay when Next.js Cache Components Activity hides this route
  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <span ref={containerRef} className="relative inline-flex items-center align-middle">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={tipId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#B79A6C]/45 bg-[#F9F7F2] text-[#515B64] transition-colors hover:border-[#71344F] hover:text-[#71344F]"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={tipId}
          role="dialog"
          aria-label={title ?? label}
          className="absolute left-0 top-full z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-[#B79A6C]/50 bg-[#20232A] p-3.5 text-left text-xs leading-relaxed text-[#F9F7F2] shadow-2xl sm:left-1/2 sm:-translate-x-1/2"
        >
          <div className="mb-1 flex items-start justify-between gap-2">
            {title && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B79A6C]">
                {title}
              </span>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close help"
              className="ml-auto inline-flex h-5 w-5 items-center justify-center rounded-full text-[#D9E1E4] hover:bg-white/10 hover:text-white"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
          <div className="text-[#E7E0D5]">{children}</div>
        </div>
      )}
    </span>
  );
}
