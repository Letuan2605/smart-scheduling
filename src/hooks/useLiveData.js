// =============================================================================
// File: src/hooks/useLiveData.js
// Tầng: React Hooks (Dùng chung cho cả Staff và Manager)
// Nghiệp vụ: Tự động làm mới dữ liệu và chuông thông báo khi kho dữ liệu thay đổi
// Đồng bộ 2 chiều: storage event, BroadcastChannel và CustomEvent
// =============================================================================

import { useEffect, useRef } from "react";

/**
 * Hook tự động đồng bộ dữ liệu khi kho dữ liệu thay đổi ở tab khác
 * hoặc khi nhận được sự kiện thay đổi dữ liệu trong cùng tab.
 * @param {Function} onSync - Callback được gọi khi có cập nhật dữ liệu
 * @param {Array} deps - Danh sách phụ thuộc (dependencies)
 * @param {Object} options - { intervalMs, enabled }
 */
export function useLiveData(onSync, deps = [], options = {}) {
  const { enabled = true, intervalMs = 0 } = options;
  const onSyncRef = useRef(onSync);

  useEffect(() => {
    onSyncRef.current = onSync;
  });

  useEffect(() => {
    if (!enabled) return;

    let debounceTimer = null;
    const triggerSync = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        try {
          onSyncRef.current?.();
        } catch (err) {
          console.error("Lỗi đồng bộ trong useLiveData:", err);
        }
      }, 50);
    };

    // 1. Lắng nghe storage event (khi tab khác trong cùng origin ghi vào localStorage)
    const handleStorage = (e) => {
      if (!e.key || e.key.includes("SMART_SCHEDULING")) {
        triggerSync();
      }
    };
    window.addEventListener("storage", handleStorage);

    // 2. Lắng nghe custom event trong cùng tab (pub/sub của mock)
    const handleCustom = () => {
      triggerSync();
    };
    window.addEventListener("smart_scheduling_db_changed", handleCustom);

    // 3. BroadcastChannel (đồng bộ tức thì giữa các tab cùng origin)
    let bc = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel("smart_scheduling_live_sync");
        bc.onmessage = () => triggerSync();
      } catch {
        /* ignore */
      }
    }

    // 4. Polling dự phòng (chuẩn bị cho khi chuyển sang Backend PHP)
    let pollTimer = null;
    if (intervalMs && intervalMs > 0) {
      pollTimer = setInterval(triggerSync, intervalMs);
    }

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      if (pollTimer) clearInterval(pollTimer);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("smart_scheduling_db_changed", handleCustom);
      if (bc) {
        try {
          bc.close();
        } catch {
          /* ignore */
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, intervalMs, ...deps]);
}

export default useLiveData;
