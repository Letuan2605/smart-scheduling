// =============================================================================
// File: src/mocks/initialData.js
// Tầng: Kho dữ liệu giả (Mocks) - Dữ liệu hạt giống ban đầu (Seed Data)
// Liên quan: US09 (Xếp lịch tự động), US10 (Lịch đã tạo), US13 (Đổi ca), US14/US15 (Ca mở), US16-19 (Nghỉ phép)
// =============================================================================

import { getNow, mondayOf, addDays, toISO, formatDateVN } from "./dateUtils.js";

const VN_DAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const DAY_IDS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/**
 * Lấy ngày Thứ 2 đầu tuần của mốc thời gian đang xét.
 * @param {Date|string} baseDate Ngày mốc (mặc định getNow())
 * @returns {Date} Thứ 2 đầu tuần (00:00:00)
 */
export function getWeekMonday(baseDate = getNow()) {
  return mondayOf(baseDate);
}

/**
 * Trả về thông tin ngày theo độ lệch ngày so với Thứ 2 đầu tuần.
 * Nhãn thứ được tính tự động từ ngày thật, không viết cứng.
 *
 * @param {number} offsetDays Số ngày cộng thêm tính từ Thứ 2 (0=T2, 1=T3, ..., 6=CN)
 * @param {Date|string} baseDate Mốc ngày tham chiếu
 * @returns {object} { isoDate, shiftDate, dayId, date }
 */
export function getShiftDateInfo(offsetDays, baseDate = getNow()) {
  const mon = getWeekMonday(baseDate);
  const d = addDays(mon, offsetDays);
  const isoDate = toISO(d);
  const dayName = VN_DAYS[d.getDay()];
  const dayId = DAY_IDS[d.getDay()];
  const shiftDate = `${dayName}, ${formatDateVN(isoDate)}`;
  return { isoDate, shiftDate, dayId, date: shiftDate };
}

// =============================================================================
// 1. ĐƠN NGHỈ PHÉP (LEAVE REQUESTS) - Khởi tạo từ getNow(), trỏ đúng ca trong lịch
// =============================================================================

/**
 * Sinh danh sách đơn xin nghỉ mẫu theo đúng yêu cầu nghiệp vụ:
 * - 2 đơn pending ở tương lai (duyệt được)
 * - 1 đơn đã duyệt có người thay thế
 * - 1 đơn đã duyệt đã tạo Open Shift
 * - 1 đơn bị từ chối
 * - 1 đơn pending ở quá khứ để demo thông báo lỗi
 *
 * Mọi đơn đều trỏ vào đúng ca nhân viên thực sự được xếp trong lịch mẫu.
 *
 * @param {Date|string} baseDate Mốc ngày tham chiếu
 * @returns {Array} Mảng các đơn xin nghỉ
 */
export function buildInitialLeaveRequests(baseDate = getNow()) {
  const dMon = getShiftDateInfo(0, baseDate); // Thứ 2
  const dThu = getShiftDateInfo(3, baseDate); // Thứ 5
  const dFri = getShiftDateInfo(4, baseDate); // Thứ 6
  const dSat = getShiftDateInfo(5, baseDate); // Thứ 7
  const dSun = getShiftDateInfo(6, baseDate); // Chủ nhật
  const dPast = getShiftDateInfo(-7, baseDate); // Thứ 2 tuần trước (quá khứ)

  return [
    // -------------------------------------------------------------------------
    // [DEMO DUYỆT ĐƯỢC 1]: Đơn pending ở tương lai trong tuần áp dụng
    // Nhân viên: NV002 (Trần Thị Bích - Barista). Lịch mẫu có ca sáng T7 (06:00 - 12:00)
    // -------------------------------------------------------------------------
    {
      id: "LV-2026-001",
      employeeId: "NV002",
      shiftDate: dSat.shiftDate,
      isoDate: dSat.isoDate,
      shiftId: "morning",
      shiftName: "Ca sáng",
      shiftTime: "06:00 - 12:00",
      leaveType: "emergency",
      leaveTypeName: "Nghỉ ốm đột xuất",
      reason: "Bị cảm sốt cần nghỉ ngơi và đi khám tại bệnh viện vào sáng Thứ 7.",
      status: "pending",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 08:30`,
      replacementId: null,
      replacementAssignedAt: null,
      managerNote: "",
      openShiftCreated: false,
    },

    // -------------------------------------------------------------------------
    // [DEMO DUYỆT ĐƯỢC 2]: Đơn pending ở tương lai trong tuần áp dụng
    // Nhân viên: NV003 (Lê Minh Cường - Cashier). Lịch mẫu có ca tối CN (17:00 - 22:00)
    // -------------------------------------------------------------------------
    {
      id: "LV-2026-002",
      employeeId: "NV003",
      shiftDate: dSun.shiftDate,
      isoDate: dSun.isoDate,
      shiftId: "evening",
      shiftName: "Ca tối",
      shiftTime: "17:00 - 22:00",
      leaveType: "planned",
      leaveTypeName: "Việc cá nhân có kế hoạch",
      reason: "Bận thi chứng chỉ ngoại ngữ tại trường đại học vào tối Chủ nhật.",
      status: "pending",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 10:15`,
      replacementId: null,
      replacementAssignedAt: null,
      managerNote: "",
      openShiftCreated: false,
    },

    // -------------------------------------------------------------------------
    // [DEMO ĐÃ DUYỆT CÓ NGƯỜI THAY]: Đơn đã duyệt thành công và có người nhận thay
    // Nhân viên: NV005 (Hoàng Văn Nam - Cashier) nghỉ ca sáng T7.
    // Người thay thế: NV003 (Lê Minh Cường - Cashier, cùng Role_Tag, đang rảnh ca sáng T7)
    // -------------------------------------------------------------------------
    {
      id: "LV-2026-003",
      employeeId: "NV005",
      shiftDate: dSat.shiftDate,
      isoDate: dSat.isoDate,
      shiftId: "morning",
      shiftName: "Ca sáng",
      shiftTime: "06:00 - 12:00",
      leaveType: "planned",
      leaveTypeName: "Nghỉ phép cá nhân",
      reason: "Gia đình ở quê có việc giỗ cần về sớm vào sáng Thứ 7.",
      status: "approved",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 14:00`,
      replacementId: "NV003",
      replacementAssignedAt: `${dMon.shiftDate.split(", ")[1]} 16:30`,
      managerNote: "Đã duyệt nghỉ. Đồng nghiệp Lê Minh Cường nhận làm thay.",
      openShiftCreated: false,
    },

    // -------------------------------------------------------------------------
    // [DEMO ĐÃ DUYỆT ĐÃ TẠO OPEN SHIFT]: Đơn đã duyệt và quản lý đã tạo Open Shift
    // Nhân viên: NV002 nghỉ ca chiều T6. Quản lý đã bấm 'Tạo Open Shift' liên kết mã OS001
    // -------------------------------------------------------------------------
    {
      id: "LV-2026-004",
      employeeId: "NV002",
      shiftDate: dFri.shiftDate,
      isoDate: dFri.isoDate,
      shiftId: "afternoon",
      shiftName: "Ca chiều",
      shiftTime: "12:00 - 17:00",
      leaveType: "planned",
      leaveTypeName: "Khám sức khỏe",
      reason: "Lịch hẹn tái khám chuyên khoa tại bệnh viện vào chiều Thứ 6.",
      status: "approved",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 11:00`,
      replacementId: null,
      replacementAssignedAt: null,
      managerNote: "Đã duyệt. Đã tạo ca trực mở OS001 để tìm người nhận ca.",
      openShiftCreated: true,
      openShiftId: "OS001",
    },

    // -------------------------------------------------------------------------
    // [DEMO BỊ TỪ CHỐI]: Đơn xin nghỉ bị Quản lý từ chối kèm lý do
    // Nhân viên: NV001 (Nguyễn Văn An - Shift_Leader). Xin nghỉ ca sáng T5
    // -------------------------------------------------------------------------
    {
      id: "LV-2026-005",
      employeeId: "NV001",
      shiftDate: dThu.shiftDate,
      isoDate: dThu.isoDate,
      shiftId: "morning",
      shiftName: "Ca sáng",
      shiftTime: "06:00 - 12:00",
      leaveType: "planned",
      leaveTypeName: "Việc cá nhân",
      reason: "Muốn nghỉ sáng Thứ 5 để đi xử lý thủ tục hành chính.",
      status: "rejected",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 16:00`,
      replacementId: null,
      replacementAssignedAt: null,
      rejectReason: "Ca sáng Thứ 5 thiếu trưởng ca quản lý và không tìm được người thay thế.",
      openShiftCreated: false,
    },

    // -------------------------------------------------------------------------
    // [DEMO LỖI QUÁ KHỨ]: Đơn pending ở quá khứ cố tình để demo thông báo lỗi
    // Khi Quản lý duyệt, hệ thống ném lỗi: 'Ca xin nghỉ đã bắt đầu hoặc đã qua...'
    // -------------------------------------------------------------------------
    {
      id: "LV-2026-006",
      employeeId: "NV001",
      shiftDate: dPast.shiftDate,
      isoDate: dPast.isoDate,
      shiftId: "morning",
      shiftName: "Ca sáng",
      shiftTime: "06:00 - 12:00",
      leaveType: "emergency",
      leaveTypeName: "Nghỉ đột xuất quá khứ",
      reason: "Quên xin phép trước, xin bổ sung cho ca sáng tuần trước.",
      status: "pending",
      createdAt: `${dPast.shiftDate.split(", ")[1]} 07:00`,
      replacementId: null,
      replacementAssignedAt: null,
      managerNote: "",
      openShiftCreated: false,
    },
  ];
}

export const initialLeaveRequests = buildInitialLeaveRequests();

// =============================================================================
// 2. YÊU CẦU ĐỔI CA (SHIFT EXCHANGES) - Đủ 3 loại (A, B, C) theo yêu cầu
// =============================================================================

/**
 * Sinh danh sách đơn đổi ca mẫu theo đúng 3 loại:
 * - Loại A: pending_manager duyệt thành công (NV003 ↔ NV005, cùng Cashier, Đang làm việc)
 * - Loại B: pending_manager bị từ chối vì người nhận đang "Nghỉ phép" (NV002 nhờ NV004, cùng Barista)
 * - Loại C: pending_manager bị từ chối vì ngày nằm ngoài tuần áp dụng (tuần trước)
 *
 * @param {Date|string} baseDate Mốc ngày tham chiếu
 * @returns {Array} Mảng các đơn đổi ca
 */
export function buildInitialExchangeRequests(baseDate = getNow()) {
  const dFri = getShiftDateInfo(4, baseDate); // Thứ 6
  const dSat = getShiftDateInfo(5, baseDate); // Thứ 7
  const dMon = getShiftDateInfo(0, baseDate); // Thứ 2
  const dPastOut = getShiftDateInfo(-3, baseDate); // Thứ 6 tuần trước (ngoài tuần áp dụng)

  return [
    // -------------------------------------------------------------------------
    // [DEMO THÀNH CÔNG - LOẠI A]: Đơn pending_manager hợp lệ
    // Người yêu cầu: NV003 (Cashier, "Đang làm việc"), có ca chiều T6 (12:00 - 17:00)
    // Người nhận: NV005 (Cashier, "Đang làm việc"), có ca sáng T7 (06:00 - 12:00)
    // Kết quả mong đợi: Duyệt thành công, lịch và chấm công đổi sang người mới
    // -------------------------------------------------------------------------
    {
      id: "EX-2026-005",
      requesterId: "NV003",
      requesterShift: {
        date: dFri.shiftDate,
        isoDate: dFri.isoDate,
        dayId: "T6",
        shiftId: "afternoon",
        shiftName: "Ca chiều",
        time: "12:00 - 17:00",
      },
      targetEmployeeId: "NV005",
      targetShift: {
        date: dSat.shiftDate,
        isoDate: dSat.isoDate,
        dayId: "T7",
        shiftId: "morning",
        shiftName: "Ca sáng",
        time: "06:00 - 12:00",
      },
      exchangeType: "swap",
      reason: "Đổi ca chiều Thứ 6 lấy ca sáng Thứ 7 để xử lý việc riêng.",
      status: "pending_manager",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 09:30`,
      peerRespondedAt: `${dMon.shiftDate.split(", ")[1]} 10:15`,
      managerNote: "",
    },

    // -------------------------------------------------------------------------
    // [DEMO CHẶN LỖI - LOẠI B]: Đơn bị chặn duyệt vì người nhận đang "Nghỉ phép"
    // Người yêu cầu: NV002 (Barista, "Đang làm việc"), có ca chiều T6 (12:00 - 17:00)
    // Người nhận: NV004 (Barista, nhưng status = "Nghỉ phép")
    // Kết quả: Báo lỗi '...không còn ở trạng thái Đang làm việc (hiện tại: Nghỉ phép)!'
    // -------------------------------------------------------------------------
    {
      id: "EX-2026-006",
      requesterId: "NV002",
      requesterShift: {
        date: dFri.shiftDate,
        isoDate: dFri.isoDate,
        dayId: "T6",
        shiftId: "afternoon",
        shiftName: "Ca chiều",
        time: "12:00 - 17:00",
      },
      targetEmployeeId: "NV004",
      targetShift: null,
      exchangeType: "cover",
      reason: "Nhờ chị Dung trực thay ca chiều Thứ 6 vì bận việc gia đình.",
      status: "pending_manager",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 11:20`,
      peerRespondedAt: `${dMon.shiftDate.split(", ")[1]} 11:45`,
      managerNote: "",
    },

    // -------------------------------------------------------------------------
    // [DEMO CHẶN LỖI - LOẠI C]: Đơn bị chặn duyệt vì ngày nằm ngoài tuần áp dụng
    // Ca làm việc: Ngày thuộc tuần trước (-5 ngày trước Thứ 2 tuần này)
    // Kết quả mong đợi: Báo lỗi 'Ngày này không thuộc lịch đang áp dụng'
    // -------------------------------------------------------------------------
    {
      id: "EX-2026-001",
      requesterId: "NV003",
      requesterShift: {
        date: dPastOut.shiftDate,
        isoDate: dPastOut.isoDate,
        dayId: dPastOut.dayId,
        shiftId: "afternoon",
        shiftName: "Ca chiều",
        time: "12:00 - 17:00",
      },
      targetEmployeeId: "NV005",
      targetShift: null,
      exchangeType: "cover",
      reason: "Đơn đổi ca của tuần trước gửi muộn cần quản lý xem xét.",
      status: "pending_manager",
      createdAt: `${dPastOut.shiftDate.split(", ")[1]} 09:30`,
      peerRespondedAt: `${dPastOut.shiftDate.split(", ")[1]} 10:15`,
      managerNote: "",
    },

    // Đơn pending_peer: NV005 nhờ NV003 ca sáng T7
    {
      id: "EX-2026-002",
      requesterId: "NV005",
      requesterShift: {
        date: dSat.shiftDate,
        isoDate: dSat.isoDate,
        dayId: "T7",
        shiftId: "morning",
        shiftName: "Ca sáng",
        time: "06:00 - 12:00",
      },
      targetEmployeeId: "NV003",
      targetShift: null,
      exchangeType: "cover",
      reason: "Bận thi kết thúc học phần tại trường đại học.",
      status: "pending_peer",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 11:00`,
      peerRespondedAt: null,
      managerNote: "",
    },

    // Đơn approved trong lịch sử
    {
      id: "EX-2026-003",
      requesterId: "NV001",
      requesterShift: {
        date: dMon.shiftDate,
        isoDate: dMon.isoDate,
        dayId: "T2",
        shiftId: "morning",
        shiftName: "Ca sáng",
        time: "06:00 - 12:00",
      },
      targetEmployeeId: "NV005",
      targetShift: null,
      exchangeType: "cover",
      reason: "Có hẹn khám nha khoa buổi sáng.",
      status: "approved",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 08:20`,
      peerRespondedAt: `${dMon.shiftDate.split(", ")[1]} 09:00`,
      managerRespondedAt: `${dMon.shiftDate.split(", ")[1]} 10:30`,
      managerNote: "Đồng ý phê duyệt, cả hai nhân viên đã xác nhận.",
    },

    // Đơn rejected trong lịch sử
    {
      id: "EX-2026-004",
      requesterId: "NV001",
      requesterShift: {
        date: dSat.shiftDate,
        isoDate: dSat.isoDate,
        dayId: "T7",
        shiftId: "evening",
        shiftName: "Ca tối",
        time: "17:00 - 22:00",
      },
      targetEmployeeId: "NV003",
      targetShift: null,
      exchangeType: "cover",
      reason: "Việc cá nhân cuối tuần.",
      status: "rejected",
      createdAt: `${dMon.shiftDate.split(", ")[1]} 08:00`,
      peerRespondedAt: null,
      managerRespondedAt: `${dMon.shiftDate.split(", ")[1]} 09:10`,
      rejectReason: "Khác kỹ năng chuyên môn (Phục vụ không thể nhờ Thu ngân trực thay ca Leader).",
    },
  ];
}

export const initialExchangeRequests = buildInitialExchangeRequests();

// =============================================================================
// 3. CA MẪU (SHIFT TEMPLATES)
// =============================================================================
export const initialShiftTemplates = [
  {
    id: "tpl_morning",
    code: "SHIFT-SANG",
    name: "Ca sáng",
    startTime: "06:00",
    endTime: "12:00",
    duration: 6,
    color: "blue",
    phucVu: 1,
    phaChe: 1,
    thuNgan: 0,
    total: 2,
    status: "active",
    desc: "Ca mở cửa phục vụ cà phê sáng, điểm tâm và chuẩn bị thiết bị.",
    hourlyRateMultiplier: 1.0,
  },
  {
    id: "tpl_afternoon",
    code: "SHIFT-CHIEU",
    name: "Ca chiều",
    startTime: "12:00",
    endTime: "17:00",
    duration: 5,
    color: "amber",
    phucVu: 0,
    phaChe: 1,
    thuNgan: 1,
    total: 2,
    status: "active",
    desc: "Ca phục vụ khách giờ trưa, xế chiều và tiếp nhận bàn giao nguyên liệu.",
    hourlyRateMultiplier: 1.0,
  },
  {
    id: "tpl_evening",
    code: "SHIFT-TOI",
    name: "Ca tối",
    startTime: "17:00",
    endTime: "22:00",
    duration: 5,
    color: "indigo",
    phucVu: 1,
    phaChe: 0,
    thuNgan: 0,
    total: 1,
    status: "active",
    desc: "Ca tối phục vụ đồ uống, dọn dẹp kiểm kê đóng cửa (hệ số ca đêm x1.2).",
    hourlyRateMultiplier: 1.2,
  },
  {
    id: "tpl_peak",
    code: "SHIFT-PEAK",
    name: "Ca cao điểm (Part-time)",
    startTime: "11:00",
    endTime: "14:00",
    duration: 3,
    color: "emerald",
    phucVu: 1,
    phaChe: 1,
    thuNgan: 0,
    total: 2,
    status: "active",
    desc: "Ca tăng cường khung giờ đông khách buổi trưa.",
    hourlyRateMultiplier: 1.0,
  },
];

// =============================================================================
// 4. CA TRỰC MỞ (OPEN SHIFTS) - Trỏ đúng vào các ca đang thiếu người trong lịch
// =============================================================================
const SHIFT = {
  morning: { shiftCode: "morning", shiftName: "Sáng", startTime: "06:00", endTime: "12:00" },
  afternoon: { shiftCode: "afternoon", shiftName: "Chiều", startTime: "12:00", endTime: "17:00" },
  evening: { shiftCode: "evening", shiftName: "Tối", startTime: "17:00", endTime: "22:00" },
};

/**
 * Sinh danh sách Ca trực mở mẫu:
 * Mọi ca mở đều trỏ vào ca đang thiếu người trong lịch phân công tuần hiện tại.
 *
 * @param {Date|string} baseDate Mốc ngày tham chiếu
 * @returns {Array} Mảng các ca trực mở
 */
export function buildInitialOpenShifts(baseDate = getNow()) {
  const dTue = getShiftDateInfo(1, baseDate); // Thứ 3
  const dFri = getShiftDateInfo(4, baseDate); // Thứ 6
  const dPast = getShiftDateInfo(-3, baseDate); // Quá khứ (-3 ngày)
  const base = { cancelled: false, version: 1, note: "" };

  return [
    // OS001: Chiều Thứ 6 thiếu Pha chế do NV002 được duyệt nghỉ (LV-2026-004)
    {
      id: "OS001",
      date: dFri.isoDate,
      ...SHIFT.afternoon,
      role: "Barista",
      needed: 1,
      bonus: 50000,
      ...base,
      note: "Thay thế vị trí Pha chế do nhân viên nghỉ phép",
      claims: [],
    },
    // OS002: Chiều Thứ 3 trống 100% nhân sự trong lịch mẫu
    {
      id: "OS002",
      date: dTue.isoDate,
      ...SHIFT.afternoon,
      role: "Barista",
      needed: 1,
      bonus: 30000,
      ...base,
      note: "Bổ sung vị trí pha chế cho ca chiều",
      claims: [],
    },
    // OS003: Tối Thứ 6 trống nhân sự trong lịch mẫu
    {
      id: "OS003",
      date: dFri.isoDate,
      ...SHIFT.evening,
      role: "Shift_Leader",
      needed: 1,
      bonus: 40000,
      ...base,
      note: "Cần trưởng ca hỗ trợ đóng cửa cuối tuần",
      claims: [],
    },
    // OS004: Ca quá khứ (đã đóng)
    {
      id: "OS004",
      date: dPast.isoDate,
      ...SHIFT.morning,
      role: "Barista",
      needed: 1,
      bonus: 0,
      ...base,
      claims: [],
    },
    // OS005: Ca đã bị Quản lý hủy
    {
      id: "OS005",
      date: dTue.isoDate,
      ...SHIFT.evening,
      role: "Cashier",
      needed: 1,
      bonus: 0,
      ...base,
      cancelled: true,
      claims: [],
    },
  ];
}
