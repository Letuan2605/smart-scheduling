import { useCallback, useEffect, useState } from "react";
import { buildReport, fetchTasks } from "../reportData";

export default function useReportData(filters) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    if (filters.period === "custom" && (!filters.from || !filters.to || filters.from > filters.to)) {
      setLoading(false);
      setError(!filters.from || !filters.to
        ? "Vui lòng chọn đủ ngày bắt đầu và ngày kết thúc."
        : "Ngày bắt đầu không được sau ngày kết thúc.");
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError("");

    fetchTasks()
      .then((tasks) => {
        if (active) setReport(buildReport(tasks, filters));
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Không thể tải dữ liệu thống kê.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, reloadKey]);

  return { report, loading, error, reload };
}
