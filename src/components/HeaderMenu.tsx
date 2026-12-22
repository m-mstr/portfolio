"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** Below md, the links fold into a panel under the header. From md up, they sit in the header row. */
export function HeaderMenu({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!isOpen) return;
    // Picking a link or tapping outside closes it. The button toggles it itself.
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (buttonRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target) && !target.closest("a")) return;
      setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen((open) => !open)}
        className="rounded-sm text-sm text-muted transition-colors hover:text-accent focus-visible:text-accent md:hidden"
      >
        Menu
      </button>
      <div
        ref={menuRef}
        id={id}
        data-open={isOpen}
        className="absolute inset-x-0 top-full border-b border-line bg-page px-5 py-4 not-data-[open=true]:max-md:hidden md:contents"
      >
        {children}
      </div>
    </>
  );
}
