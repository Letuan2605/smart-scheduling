/**
 * Tầng: Dùng chung (Shared - Single Source of Truth)
 * Nghiệp vụ: Bảng màu và quy chuẩn hiển thị theo Ca làm việc (US10, US13)
 * Quy tắc chuẩn:
 * 1. Màu theo CA, KHÔNG theo thứ (áp dụng đồng bộ cho cả Manager và Staff).
 * 2. Bảng màu LẠNH, nhạt, thanh nhã (Hài hòa Navy #0F172A và nền pastel #DCEBF5):
 *    - Ca Sáng: Nền #E6F4FA, viền trái 4px #2B9FCF, chữ #0C3B54, chấm #2B9FCF, badge #D4EEF9, ô nhãn #F5FAFD.
 *    - Ca Chiều: Nền #E4F5F1, viền trái 4px #2A9D8F, chữ #0B4A43, chấm #2A9D8F, badge #D1EFE9, ô nhãn #F4FBF9.
 *    - Ca Tối: Nền #ECEBF8, viền trái 4px #5B5BC4, chữ #27276B, chấm #5B5BC4, badge #DFDEF3, ô nhãn #F7F7FD.
 * 3. Thanh "Ca tiếp theo": Nền trung tính #F4F7F9, viền 1px #D9E8F5, không dùng #D9E8F5/#CBE3F0 làm nền cả thanh.
 * 4. Cột Hôm nay: Nền trung tính #F0F6FB, đầu cột giữ nhãn "Hôm nay" màu navy #0F172A.
 * 5. Ô trống trong lịch: Nền #FAFBFC, viền #E5ECF1, bỏ dấu "—".
 */

export const SHIFT_COLORS = {
  morning: {
    code: "morning",
    name: "Sáng",
    shiftName: "Ca Sáng",
    bg: "#E6F4FA",
    border: "#2B9FCF",
    text: "#0C3B54",
    dot: "#2B9FCF",
    badgeBg: "#D4EEF9",
    badgeText: "#0C3B54",
    rowHeaderBg: "#F5FAFD", // ~40% độ đậm của nền thẻ trên nền trắng
  },
  afternoon: {
    code: "afternoon",
    name: "Chiều",
    shiftName: "Ca Chiều",
    bg: "#E4F5F1",
    border: "#2A9D8F",
    text: "#0B4A43",
    dot: "#2A9D8F",
    badgeBg: "#D1EFE9",
    badgeText: "#0B4A43",
    rowHeaderBg: "#F4FBF9",
  },
  evening: {
    code: "evening",
    name: "Tối",
    shiftName: "Ca Tối",
    bg: "#ECEBF8",
    border: "#5B5BC4",
    text: "#27276B",
    dot: "#5B5BC4",
    badgeBg: "#DFDEF3",
    badgeText: "#27276B",
    rowHeaderBg: "#F7F7FD",
  },
};

export const NEXT_SHIFT_BAR = {
  bg: "#F4F7F9",
  border: "#D9E8F5",
  text: "#0F172A",
};

export const TODAY_HIGHLIGHT = {
  bg: "#F0F6FB",
  cellBg: "#F0F6FB",
  border: "#0F172A",
  text: "#0F172A",
};

export const EMPTY_SHIFT_CELL = {
  bg: "#FAFBFC",
  border: "#E5ECF1",
};

export const LEAVE_COLOR = {
  code: "leave",
  name: "Nghỉ phép",
  shiftName: "Nghỉ phép",
  bg: "#FAF5FF",
  border: "#9333EA",
  text: "#6B21A8",
  dot: "#9333EA",
  badgeBg: "#F3E8FF",
  badgeText: "#6B21A8",
  rowHeaderBg: "#FCF9FE",
};

export const DEFAULT_CUSTOM_SHIFT = {
  code: "custom",
  name: "Ca khác",
  shiftName: "Ca làm việc",
  bg: "#EDF3FA",
  border: "#477699",
  text: "#133852",
  dot: "#477699",
  badgeBg: "#DCE8F4",
  badgeText: "#133852",
  rowHeaderBg: "#F6F9FD",
};

export const THEME_TOKENS = {
  navy: "#0F172A",
  navyHover: "#1E293B",
  activeBg: "#CBE3F0",
  highlight: "#D9E8F5",
  pageBg: "#F4F7F9",
  shellBg: "#DCEBF5",
  nextShiftBg: "#F4F7F9",
  todayBg: "#F0F6FB",
};

/**
 * Lấy cấu hình màu sắc theo ca làm việc
 * @param {object|string} shift Đối tượng ca hoặc tên ca
 * @param {Array} customShifts Danh mục ca cấu hình từ Manager (tùy chọn)
 * @returns {object} Cấu hình màu { bg, border, text, dot, badgeBg, badgeText, rowHeaderBg, name, shiftName }
 */
export function getShiftColors(shift, customShifts = []) {
  if (!shift) return SHIFT_COLORS.morning;

  if (typeof shift === "object" && (shift.isLeave || shift.type === "leave")) {
    return LEAVE_COLOR;
  }

  const raw = String(
    shift?.shiftCode ||
    shift?.shiftName ||
    shift?.name ||
    shift?.shift_name ||
    shift?.title ||
    shift?.id ||
    shift ||
    ""
  ).toLowerCase();

  // 1. Kiểm tra theo ca mẫu chuẩn Sáng / Chiều / Tối
  if (raw.includes("sáng") || raw.includes("sang") || raw.includes("morning") || raw.includes("shift_1")) {
    return SHIFT_COLORS.morning;
  }
  if (raw.includes("chiều") || raw.includes("chieu") || raw.includes("afternoon") || raw.includes("shift_2")) {
    return SHIFT_COLORS.afternoon;
  }
  if (raw.includes("tối") || raw.includes("toi") || raw.includes("evening") || raw.includes("night") || raw.includes("shift_3")) {
    return SHIFT_COLORS.evening;
  }
  if (raw.includes("nghỉ") || raw.includes("nghi") || raw.includes("leave")) {
    return LEAVE_COLOR;
  }

  // 2. Kiểm tra theo danh mục ca cấu hình động của Manager (US10) - Chỉ dùng sắc lạnh
  if (Array.isArray(customShifts) && customShifts.length > 0) {
    const matched = customShifts.find((s) => {
      const sName = String(s.name || s.shiftName || s.id || "").toLowerCase();
      return raw.includes(sName);
    });
    if (matched) {
      if (matched.bg && matched.border) {
        return {
          code: matched.id || "custom",
          name: matched.name || "Ca khác",
          shiftName: `Ca ${matched.name || "khác"}`,
          bg: matched.bg,
          border: matched.border,
          text: matched.text || "#1E293B",
          dot: matched.border,
          badgeBg: matched.bg,
          badgeText: matched.text || "#1E293B",
          rowHeaderBg: matched.rowHeaderBg || "#F8FAFC",
        };
      }
    }
  }

  return DEFAULT_CUSTOM_SHIFT;
}

// Bảng danh mục chú thích ca mặc định dưới chân lịch
export const DEFAULT_SHIFT_LEGENDS = [
  { ...SHIFT_COLORS.morning, label: "Ca Sáng (06:00 - 12:00)" },
  { ...SHIFT_COLORS.afternoon, label: "Ca Chiều (12:00 - 17:00)" },
  { ...SHIFT_COLORS.evening, label: "Ca Tối (17:00 - 22:00)" },
  { ...LEAVE_COLOR, label: "Nghỉ phép" },
];

/**
 * Hàm tính số ca và số giờ làm việc dùng chung cho cả Manager và Staff
 * Đảm bảo số ca và số giờ luôn khớp 100% với danh sách ca hiển thị
 * @param {Array} shifts Danh sách ca làm việc
 * @returns {{ shiftCount: number, totalShifts: number, totalHours: number }}
 */
export function calculateScheduleStats(shifts) {
  const list = Array.isArray(shifts) ? shifts : [];
  const shiftCount = list.length;
  const totalHours =
    Math.round(
      list.reduce((sum, s) => {
        const d = Number(s.duration);
        if (!isNaN(d) && d > 0) return sum + d;
        if (s.startTime && s.endTime) {
          const [sh, sm] = s.startTime.split(":").map(Number);
          const [eh, em] = s.endTime.split(":").map(Number);
          return sum + ((eh * 60 + em) - (sh * 60 + sm)) / 60;
        }
        return sum;
      }, 0) * 10
    ) / 10;

  return {
    shiftCount,
    totalShifts: shiftCount,
    totalHours,
  };
}
