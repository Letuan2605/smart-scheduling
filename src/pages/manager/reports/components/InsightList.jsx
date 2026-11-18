export default function InsightList({ insights = [] }) {
  return (
    <section className="rp-panel">
      <div className="rp-section-heading">
        <div>
          <h2>Gợi ý thông minh</h2>
          <p>Phân tích tự động từ lịch trong kỳ đang chọn</p>
        </div>
        <span className="rp-insight-badge">{insights.length} gợi ý</span>
      </div>
      {insights.length ? (
        <ul className="rp-insights">
          {insights.map((insight, index) => (
            <li className={insight.level} key={`${insight.level}-${index}`}>{insight.text}</li>
          ))}
        </ul>
      ) : (
        <p className="rp-empty-note">Chưa đủ dữ liệu để đưa ra gợi ý trong kỳ này.</p>
      )}
    </section>
  );
}
