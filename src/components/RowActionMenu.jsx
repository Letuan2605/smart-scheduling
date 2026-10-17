import { useEffect, useRef } from "react";

// Menu "⋮" của từng dòng trong bảng. Đặt vị trí cố định để không bị khung cuộn của bảng cắt mất.
// items: [{ label, onClick, danger? }]
// anchor: { right, top, bottom } lấy từ getBoundingClientRect() của nút ⋮
// Nút ⋮ cần có thuộc tính data-row-menu-trigger để bấm lần nữa thì menu đóng lại.
export default function RowActionMenu({ items, anchor, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (e.type === "mousedown" && (ref.current?.contains(e.target) || e.target.closest?.("[data-row-menu-trigger]"))) return;
      onClose();
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [onClose]);

  const openUp = anchor.bottom + 180 > window.innerHeight;
  return (
    <div
      ref={ref}
      role="menu"
      style={{
        position: "fixed",
        right: window.innerWidth - anchor.right,
        top: openUp ? undefined : anchor.bottom + 4,
        bottom: openUp ? window.innerHeight - anchor.top + 4 : undefined,
      }}
      className="z-50 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
    >
      {items.map((it) => (
        <button
          key={it.label}
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            it.onClick();
          }}
          className={`block w-full px-4 py-2 text-left text-[14px] hover:bg-slate-50 ${it.danger ? "text-rose-600" : "text-slate-800"}`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
