export default function ChartCard({ title, subtitle, className = "", children }) {
  return (
    <section className={`rp-panel rp-chart-card ${className}`}>
      <div className="rp-section-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
