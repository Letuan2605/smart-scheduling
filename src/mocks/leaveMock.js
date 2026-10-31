// MOCK-ONLY: xóa khi có backend.
// =============================================================================
// QUẢN LÝ DỮ LIỆU ĐƠN XIN NGHỈ (LEAVE & TIME-OFF MOCK STORE - US 2.16 - US 2.19)
// Đã chuyển sang lưu trữ tập trung qua db.js (SMART_SCHEDULING_DB_V1)
// =============================================================================

import { employeeRoster } from "./scheduleMock.js";
import { getLeaveRequests, saveLeaveRequests as dbSaveLeaveRequests } from "./db.js";
import { initialLeaveRequests } from "./initialData.js";

export { initialLeaveRequests };

// Lấy danh sách đơn từ db.js
export function getSavedLeaveRequests() {
  return getLeaveRequests();
}

// Lưu danh sách đơn vào db.js
export function saveLeaveRequests(requests) {
  return dbSaveLeaveRequests(requests);
}

// Lấy danh sách ứng viên AI gợi ý thay thế (US 2.18)
export function getAIReplacementCandidates(leaveRequest) {
  if (!leaveRequest) return [];

  // Lấy các nhân viên khác (không phải người xin nghỉ)
  // Bỏ người xin nghỉ và những người đã từ chối nhận ca thay cho đơn này
  const declined = leaveRequest.declinedIds ?? [];
  const candidates = employeeRoster.filter((e) => e.id !== leaveRequest.employeeId && !declined.includes(e.id));

  // Tính điểm phù hợp dựa trên Role_Tag, lịch rảnh và định mức giờ
  return candidates.map((cand) => {
    const sameRole = cand.roleTag === leaveRequest.roleTag;
    const isLeader = cand.roleTag === "Shift_Leader";
    
    // Giả lập điểm phù hợp dựa theo tiêu chí nghiệp vụ
    let matchScore = 75;
    const reasons = [];

    if (sameRole) {
      matchScore += 18;
      reasons.push(`Cùng vị trí chuyên môn: ${cand.role} (${cand.roleTag})`);
    } else if (isLeader) {
      matchScore += 12;
      reasons.push(`Quản lý ca có thể bao quát đa nhiệm vị trí ${leaveRequest.roleTag}`);
    } else {
      reasons.push(`Có kỹ năng hỗ trợ vị trí ${leaveRequest.roleTag}`);
    }

    const dateStr = leaveRequest.shiftDate?.includes(", ") ? leaveRequest.shiftDate.split(", ")[1] : (leaveRequest.shiftDate || leaveRequest.isoDate || "này");
    reasons.push(`Đang rảnh khung giờ ${leaveRequest.shiftTime} ngày ${dateStr}`);
    
    // Giờ làm tuần mẫu
    const currentHours = cand.id === "NV001" ? 32 : cand.id === "NV002" ? 30 : cand.id === "NV003" ? 22 : cand.id === "NV004" ? 24 : 20;
    const maxHours = 40;
    const remaining = maxHours - currentHours;

    if (remaining >= 5) {
      matchScore += 5;
      reasons.push(`Giờ làm tuần: ${currentHours}h/${maxHours}h (còn ${remaining}h định mức, không vượt trần)`);
    } else {
      reasons.push(`Giờ làm tuần: ${currentHours}h/${maxHours}h`);
    }

    reasons.push(`Đạt tiêu chuẩn thời gian nghỉ giữa 2 ca liên tiếp (> 14 giờ)`);

    return {
      id: cand.id,
      name: cand.name,
      role: cand.role,
      roleTag: cand.roleTag,
      avatar: cand.avatar,
      contract: cand.contract,
      phone: cand.phone,
      matchScore: Math.min(99, matchScore),
      reasons,
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}