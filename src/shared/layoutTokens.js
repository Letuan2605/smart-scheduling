/**
 * File: src/shared/layoutTokens.js
 * Tầng: Dùng chung (Shared - Single Source of Truth)
 * Quy chuẩn layout cho toàn bộ các trang Staff (và Manager khi dùng chung):
 * Chuẩn kích thước lấy trực tiếp từ trang Staff "Lịch của tôi":
 * - Block gap: 20px (gap-5 / space-y-5)
 * - PageHeader card: p-5, rounded-2xl, border-slate-200/90
 * - PageCard: p-6 (hoặc p-5 sm:p-6), rounded-2xl, border-slate-200/90
 * - Toolbar: h-10 (40px), gap-2 / gap-3, button rounded-xl
 * - NoticeBar: p-4, rounded-2xl, bg-[#F4F7F9], border-[#D9E8F5]
 * - Lưới tuần (WeekGrid):
 *   + Cột nhãn ca: 150px, border-l-4 màu ca, tên ca 16px font-medium, giờ ca 14px font-normal
 *   + Đầu cột ngày: dòng 1 "Thứ X" 15px, dòng 2 ngày "dd/mm" 16px font-normal, cột hôm nay bg-[#F0F6FB]
 *   + Ô ca: padding 8px (p-2), bo góc rounded-lg, border-slate-200
 */

export const STAFF_LAYOUT = {
  // Khoảng cách giữa các khối (PageHeader, NoticeBar, StatStrip, PageCard)
  blockGap: "space-y-5",
  flexBlockGap: "flex flex-col gap-5",

  // PageHeader
  headerCard: "rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs",

  // PageCard
  pageCard: "rounded-2xl border border-slate-200/90 bg-white shadow-2xs p-6",
  pageCardInnerGap: "space-y-5",

  // Toolbar & buttons
  toolbar: "flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3",
  toolbarHeight: "h-10",
  toolbarBtn: "inline-flex h-10 items-center justify-center rounded-xl px-4 text-[13.5px] font-medium shadow-2xs transition-all",
  buttonGap: "gap-2",

  // NoticeBar
  noticeBar: "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E8F5] bg-[#F4F7F9] p-4 shadow-2xs transition-all text-[#0F172A]",

  // Week Grid (Khung lưới dùng chung)
  grid: {
    container: "overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs",
    table: "w-full table-fixed border-collapse",
    cornerWidth: "150px",
    cornerLabel: "Ca làm việc",
    cornerTh: "border-r border-slate-200 bg-slate-50/80 p-2.5 text-left text-[14px] font-normal text-slate-700",
    dayTh: "border-r border-slate-200 p-2 text-center last:border-r-0 transition-colors h-[85px] align-middle",
    dayNameText: "text-[15px] font-normal leading-snug",
    dayDateText: "text-[16px] font-normal leading-tight mt-0.5",
    todayBg: "bg-[#F0F6FB] text-[#0F172A]",
    defaultDayBg: "bg-slate-50/80 text-slate-800",
    shiftLabelTd: "border-r border-slate-200 p-3 align-middle select-none",
    shiftNameText: "text-[16px] font-medium leading-snug",
    shiftTimeText: "mt-1 flex items-center gap-1 text-[14px] font-normal text-slate-600 tabular-nums",
    cellTd: "border-r border-slate-200 p-2 align-top last:border-r-0 transition-colors",
    cellPadding: "p-2", // 8px
    cellBorder: "border-slate-200",
  },

  // Typography tokens
  typography: {
    pageTitle: "text-[22px] font-bold tracking-tight text-[#0F172A] leading-tight",
    pageSubtitle: "text-[13.5px] font-normal leading-normal text-slate-500",
    toolbarTitle: "text-[15px] font-medium text-slate-900",
    footnote: "text-[13px] font-normal text-slate-500",
    badge: "text-[12px] font-medium",
  },

  // Stacking context layers
  zIndex: {
    base: 0,
    header: 30,
    popup: 45, // Bảng thông báo chuông, dropdown portal
    modal: 50, // Modal
    toast: 60, // Toast
  },
};

export const Z_INDEX = STAFF_LAYOUT.zIndex;

export default STAFF_LAYOUT;
