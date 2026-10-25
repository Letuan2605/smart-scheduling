/**
 * Tầng: Hook trạng thái (Hook / Availability Data)
 * Chức năng: Quản lý bộ lọc, tuần đang xem và dữ liệu khả năng làm việc nhân viên (US09)
 * Nguồn dữ liệu: availabilityService -> db.js
 */
import { useEffect, useMemo, useState } from "react";
import { getNow, mondayOf, startOfDay, addDays, toISO } from "../../../../mocks/dateUtils.js";
import { getWeeklyStaffAvailability, subscribeAvailability } from "../../../../services/availabilityService";

/**
 * Hook cung cấp dữ liệu khả năng làm việc cho Manager (US09)
 */
export function useAvailabilityData(initialWeekMonday) {
  // Mặc định là tuần kế tiếp (Next Week)
  const [weekMonday, setWeekMonday] = useState(() => {
    if (initialWeekMonday) return initialWeekMonday;
    const now = getNow();
    const currentMonday = mondayOf(startOfDay(now));
    const nextMonday = addDays(currentMonday, 7);
    return toISO(nextMonday);
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [, setRefreshKey] = useState(0);

  // Lắng nghe thay đổi dữ liệu từ Sổ cái SSOT (db.js)
  useEffect(() => {
    const unsub = subscribeAvailability(() => {
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

  // Đọc trực tiếp dữ liệu theo tuần đang chọn từ Sổ cái SSOT
  const data = getWeeklyStaffAvailability(weekMonday);

  // Điều hướng tuần trước / tuần sau
  const handlePrevWeek = () => {
    const prev = addDays(new Date(weekMonday), -7);
    setWeekMonday(toISO(prev));
  };

  const handleNextWeek = () => {
    const next = addDays(new Date(weekMonday), 7);
    setWeekMonday(toISO(next));
  };

  // Lọc danh sách nhân viên theo ô tìm kiếm và Role_Tag
  const filteredEmployees = useMemo(() => {
    if (!data?.employees) return [];
    return data.employees.filter((emp) => {
      if (roleFilter !== "all" && emp.roleTag !== roleFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchName = emp.name.toLowerCase().includes(q);
        const matchId = emp.id.toLowerCase().includes(q);
        if (!matchName && !matchId) return false;
      }
      return true;
    });
  }, [data, search, roleFilter]);

  return {
    weekMonday,
    setWeekMonday,
    weekLabel: data?.weekLabel || "",
    days: data?.days || [],
    shifts: data?.shifts || [],
    employees: filteredEmployees,
    rawEmployeesCount: data?.employees?.length || 0,
    summary: data?.summary || {
      totalEmployees: 0,
      registeredCount: 0,
      unregisteredCount: 0,
      totalAvailable: 0,
      totalBusy: 0,
    },
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    selectedEmp,
    setSelectedEmp,
    handlePrevWeek,
    handleNextWeek,
  };
}
