import { FaArrowUp, FaArrowDown } from "react-icons/fa";
import "./StatCard.css";

function StatCard({ title, value, icon, trend, trendValue }) {
  // Format the value
  const formattedValue = Number(value).toLocaleString("en-IN");

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-icon">{icon}</div>
        <div className="card-title">
          <h3>{title}</h3>
        </div>
      </div>

      <div className="card-body">
        <h2>₹ {formattedValue}</h2>
        {trend && (
          <div className={`trend ${trend}`}>
            {trend === "up" ? <FaArrowUp /> : <FaArrowDown />}
            {trendValue}% from last month
          </div>
        )}
        <p>Total {title}</p>
      </div>
    </div>
  );
}

export default StatCard;