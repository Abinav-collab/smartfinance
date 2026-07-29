import "./FinanceChart.css";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#2563EB",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

function FinanceChart({
  data = [],
  chartType = "line",
  title = "Analytics",
}) {
  const isDashboardData =
    data.length > 0 && data[0].month !== undefined;

  const renderChart = () => {
    switch (chartType) {
      case "bar":
        return (
          <BarChart data={data}>
            <CartesianGrid
              stroke="#E2E8F0"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey={isDashboardData ? "month" : "name"}
              tick={{ fill: "#64748B", fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "#64748B", fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 8px 24px rgba(15,23,42,.12)",
              }}
              cursor={{ fill: "rgba(37,99,235,.05)" }}
            />

            <Legend />

            {isDashboardData ? (
              <>
                <Bar
                  dataKey="income"
                  fill="#22C55E"
                  radius={[8, 8, 0, 0]}
                />

                <Bar
                  dataKey="expense"
                  fill="#EF4444"
                  radius={[8, 8, 0, 0]}
                />
              </>
            ) : (
              <Bar
                dataKey="value"
                fill="#2563EB"
                radius={[8, 8, 0, 0]}
              />
            )}
          </BarChart>
        );

      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={isDashboardData ? "income" : "value"}
              nameKey={isDashboardData ? "month" : "name"}
              outerRadius={100}
              label
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 8px 24px rgba(15,23,42,.12)",
              }}
            />

            <Legend />
          </PieChart>
        );

      default:
        return (
          <LineChart data={data}>
            <CartesianGrid
              stroke="#E2E8F0"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey={isDashboardData ? "month" : "name"}
              tick={{ fill: "#64748B", fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "#64748B", fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 8px 24px rgba(15,23,42,.12)",
              }}
            />

            <Legend />

            {isDashboardData ? (
              <>
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="#22C55E"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 8 }}
                />

                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="#EF4444"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </>
            ) : (
              <Line
                type="monotone"
                dataKey="value"
                stroke="#2563EB"
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 8 }}
              />
            )}
          </LineChart>
        );
    }
  };

  return (
    <div className="finance-chart">

      <div className="chart-header">

        <div>
          <h2>{title}</h2>
          <p>Compare your financial performance over time</p>
        </div>

        <div className="chart-badge">
          This Month
        </div>

      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={340}>
          {renderChart()}
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default FinanceChart;