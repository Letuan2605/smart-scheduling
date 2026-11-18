export default function StatCard({ label, value, previous, formatter = (number) => number, icon, inverse = false }) {
  const difference = value - previous;
  const change = previous === 0 ? null : (difference / Math.abs(previous)) * 100;
  const favorable = inverse ? difference <= 0 : difference >= 0;
  const trend = difference === 0 ? "neutral" : favorable ? "good" : "bad";

  return (
    <article className="rp-kpi">
      <div className="rp-kpi-top">
        <span className="rp-kpi-label">{label}</span>
        <span className="rp-kpi-icon" aria-hidden="true">{icon}</span>
      </div>
      <strong className="rp-kpi-value">{formatter(value)}</strong>
      <span className={`rp-delta ${trend}`}>
        {change === null
          ? previous === 0 && value > 0 ? "Mới phát sinh so với kỳ trước" : "Không có dữ liệu kỳ trước"
          : `${difference > 0 ? "▲" : difference < 0 ? "▼" : "•"} ${Math.abs(change).toFixed(1)}% so với kỳ trước`}
      </span>
    </article>
  );
}
