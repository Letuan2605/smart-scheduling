import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "./ChartCard";

const COLORS = ["#2B9FCF", "#2A9D8F", "#F4A261", "#8B7CF6", "#E76F51"];
const AXIS = { fill: "#64748B", fontSize: 11 };
const TOOLTIP = { borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 };
const formatNumber = (value) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(value);

function HoursHeatmap({ days }) {
  const maxDone = Math.max(1, ...days.flatMap((day) => day.hours.map((slot) => slot.done)));

  return (
    <div className="rp-heat-wrap">
      <div className="rp-heat rp-heat-head">
        <span />
        {days[0]?.hours.map((slot) => <span key={slot.hour}>{slot.hour}h</span>)}
      </div>
      {days.map((day) => (
        <div className="rp-heat" key={day.label}>
          <strong>{day.label}</strong>
          {day.hours.map((slot) => {
            const intensity = slot.done / maxDone;
            const background = slot.count
              ? `rgba(43, 159, 207, ${0.12 + intensity * 0.72})`
              : "#F1F5F9";
            return (
              <span
                className="rp-cell"
                key={slot.hour}
                title={`${day.label}, ${slot.hour}:00 — ${slot.done}/${slot.count} lịch hoàn thành`}
                style={{ background }}
              >
                {slot.count || ""}
              </span>
            );
          })}
        </div>
      ))}
      <p className="rp-chart-note">Màu đậm thể hiện số lịch hoàn thành nhiều hơn; số trong ô là tổng lịch.</p>
    </div>
  );
}

export default function ReportChartsGrid({ report }) {
  const hasCategoryHours = report.byCategory.length > 0;
  const topItems = report.byCategory.slice(0, 5);
  const hasEmployeeHours = report.byEmployee.length > 0;
  const bars = hasCategoryHours ? topItems : report.byEmployee;
  const barLabel = hasCategoryHours ? "Danh mục" : "Nhân viên";

  return (
    <div className="rp-charts">
      <ChartCard title="Lịch hoàn thành" subtitle="Số lịch hoàn thành theo ngày hoặc tuần">
        <div className="rp-chart-viz">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={report.series} margin={{ top: 8, right: 12, bottom: 4, left: -18 }}>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} minTickGap={20} />
              <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP} formatter={(value) => [`${value} lịch`, "Hoàn thành"]} />
              <Line type="monotone" dataKey="done" name="Hoàn thành" stroke="#2B9FCF" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <ChartCard title="Thời gian theo danh mục" subtitle="Phân bổ giờ thực tế">
        {hasCategoryHours ? (
          <div className="rp-donut-layout">
            <div className="rp-donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={report.byCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={76} paddingAngle={3} stroke="none">
                    {report.byCategory.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP} formatter={(value) => [`${formatNumber(value)} giờ`, "Thời gian"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="rp-legend">
              {report.byCategory.map((item, index) => (
                <li key={item.name}><i style={{ background: COLORS[index % COLORS.length] }} />{item.name}<strong>{formatNumber(item.value)}h</strong></li>
              ))}
            </ul>
          </div>
        ) : <p className="rp-empty-note">Chưa có giờ thực tế trong kỳ này.</p>}
      </ChartCard>

      <ChartCard title="Khung giờ hiệu quả" subtitle="Số lịch hoàn thành theo ngày và giờ" className="rp-chart-wide">
        <HoursHeatmap days={report.heat} />
      </ChartCard>

      <ChartCard title={`Top ${barLabel.toLocaleLowerCase("vi")} tốn thời gian`} subtitle="Giờ thực tế trong kỳ">
        {(hasCategoryHours || hasEmployeeHours) ? (
          <div className="rp-chart-viz">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bars} layout="vertical" margin={{ top: 4, right: 18, bottom: 4, left: 8 }}>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={AXIS} axisLine={false} tickLine={false} width={92} />
                <Tooltip contentStyle={TOOLTIP} formatter={(value) => [`${formatNumber(value)} giờ`, "Thực tế"]} />
                <Bar dataKey="value" name="Giờ thực tế" fill="#2B9FCF" radius={[0, 5, 5, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="rp-empty-note">Chưa có giờ thực tế để xếp hạng.</p>}
      </ChartCard>

      <ChartCard title="Kế hoạch và thực tế" subtitle="Đối chiếu giờ phân công và giờ đã thực hiện">
        <div className="rp-chart-viz">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.series} margin={{ top: 8, right: 12, bottom: 4, left: -18 }}>
              <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} minTickGap={20} />
              <YAxis tick={AXIS} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP} formatter={(value) => [`${formatNumber(value)} giờ`]} />
              <Legend verticalAlign="top" height={28} iconType="circle" iconSize={8} />
              <Bar dataKey="planned" name="Kế hoạch" fill="#A9CDE0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" name="Thực tế" fill="#2A9D8F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}
