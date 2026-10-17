import { useCallback, useEffect, useRef, useState } from "react";

// Nút "⋮" cuối mỗi dòng của bảng + menu thao tác.
// items: [{ label, onClick, danger? }]. Menu đặt vị trí cố định để không bị khung cuộn của bảng cắt mất.
export default function RowMenu({ label, items }) {
  const [anchor, setAnchor] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const close = useCallback(() => setAnchor(null), []);

  useEffect(() => {
    if (!anchor) return undefined;
    const onDown = (e) => {
      if (menuRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      close();
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [anchor, close]);

  const toggle = (e) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setAnchor((a) => (a ? null : { right: r.right, top: r.top, bottom: r.bottom }));
  };

  const openUp = anchor && anchor.bottom + 120 > window.innerHeight;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        onClick={toggle}
        className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <circle cx="12" cy="5" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="12" cy="19" r="1.6" />
        </svg>
      </button>
      {anchor && (
        <div
          ref={menuRef}
          role="menu"
          style={{
            position: "fixed",
            right: window.innerWidth - anchor.right,
            top: openUp ? undefined : anchor.bottom + 4,
            bottom: openUp ? window.innerHeight - anchor.top + 4 : undefined,
          }}
          className="z-50 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-left shadow-lg"
        >
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                it.onClick();
              }}
              className={`block w-full px-4 py-2 text-left text-[14px] hover:bg-slate-50 ${it.danger ? "text-rose-600" : "text-slate-800"}`}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
