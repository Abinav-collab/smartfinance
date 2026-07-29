// components/analytics/AnalyticsStats.jsx
function AnalyticsStats({ stats }) {
  const cards = [
    {
      title: "Total",
      value: stats.total || 0,
      icon: "💰",
      color: "#2563eb",
    },
    {
      title: "Highest",
      value: stats.highest || 0,
      icon: "📈",
      color: "#10B981",
    },
    {
      title: "Average",
      value: stats.average || 0,
      icon: "📊",
      color: "#F59E0B",
    },
  ];

  return (
    <div className="analytics-cards">
      {cards.map((card) => (
        <div className="stat-card" key={card.title}>
          <div className="stat-top">
            <div
              className="stat-icon"
              style={{ background: card.color }}
            >
              {card.icon}
            </div>
            <span className="stat-title">{card.title}</span>
          </div>
          <h2 className="stat-value">
            ₹{" "}
            {Number(card.value).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>
      ))}
    </div>
  );
}

export default AnalyticsStats;