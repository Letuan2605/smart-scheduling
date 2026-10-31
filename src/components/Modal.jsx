import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Z_INDEX } from "../shared/layoutTokens";

const SIZE_MAP = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-3xl",
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
};

export default function Modal({
  open,
  isOpen,
  title,
  header,
  footer,
  onClose,
  children,
  maxWidth,
  size,
  bodyClassName = "",
  className = "",
}) {
  const isVisible = open ?? isOpen ?? false;
  const previousFocusRef = useRef(null);
  const modalBoxRef = useRef(null);

  // Save previous focused element to return focus when closed
  useEffect(() => {
    if (isVisible) {
      previousFocusRef.current = document.activeElement;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      // Focus first focusable element inside modal or modal box
      const timer = setTimeout(() => {
        if (modalBoxRef.current) {
          const focusable = modalBoxRef.current.querySelector(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusable) {
            focusable.focus();
          } else {
            modalBoxRef.current.focus?.();
          }
        }
      }, 50);

      const handleKeyDown = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose?.();
        }
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", handleKeyDown);
        if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
          previousFocusRef.current.focus();
        }
      };
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const widthClass = maxWidth || (size && SIZE_MAP[size]) || (footer || header ? "max-w-4xl" : "max-w-2xl");

  // Two-phase layout (Fixed Header, Scrollable Body, Fixed Footer) if header or footer is present
  const hasStructuredLayout = Boolean(header || footer);

  return (
    <div
      style={{ zIndex: Z_INDEX.modal }}
      className="fixed inset-0 grid place-items-center bg-slate-900/50 p-4 transition-opacity animate-in fade-in-50 duration-150"
      onClick={onClose}
    >
      <div
        ref={modalBoxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className={`flex max-h-[90vh] w-full ${widthClass} flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: custom or default */}
        {header ? (
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 bg-white shrink-0">
            {header}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : title ? (
          <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 bg-white shrink-0">
            <h3 id="modal-title" className="text-[17px] font-semibold text-slate-900">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* Scrollable Body */}
        <div className={`flex-1 overflow-y-auto ${hasStructuredLayout ? "" : "p-6"} ${bodyClassName}`}>
          {children}
        </div>

        {/* Fixed Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-3.5 bg-slate-50/50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
