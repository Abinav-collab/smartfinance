// components/SmartChart.jsx
import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { FaChartBar, FaChartLine, FaChartPie } from "react-icons/fa";
import "./SmartChart.css";

const COLORS = ["#2563EB", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6"];

function SmartChart({
  data = [],
  title = "Analytics",
  xAxisKey = "name",
  yAxisKey = "value",
  yAxisKey2 = null,
  height = 340,
  showLegend = true,
  showTooltip = true,
  showGrid = true,
  animate = true,
  defaultChartType = "auto",
  color = "#2563EB",
  color2 = "#22C55E",
}) {
  const [chartType, setChartType] = useState(defaultChartType);
  const [selectedView, setSelectedView] = useState("auto");
  const [viewOptions, setViewOptions] = useState([]);

  useEffect(() => {
    if (defaultChartType === "auto") {
      detectBestChartType();
    }
  }, [data, defaultChartType]);

  const detectBestChartType = () => {
    const dataLength = data.length;
    const uniqueValues = new Set(data.map(item => item[xAxisKey])).size;

    const options = [];

    if (dataLength > 0) {
      if (dataLength >= 12) {
        options.push({ type: "line", icon: <FaChartLine />, label: "Line Chart" });
        options.push({ type: "area", icon: <FaChartLine />, label: "Area Chart" });
      }
      
      if (dataLength < 12) {
        options.push({ type: "bar", icon: <FaChartBar />, label: "Bar Chart" });
      }
      
      if (!options.some(o => o.type === "bar")) {
        options.push({ type: "bar", icon: <FaChartBar />, label: "Bar Chart" });
      }
      if (!options.some(o => o.type === "line")) {
        options.push({ type: "line", icon: <FaChartLine />, label: "Line Chart" });
      }
      
      if (dataLength <= 6 && uniqueValues <= 6) {
        options.push({ type: "pie", icon: <FaChartPie />, label: "Pie Chart" });
      }
    }

    setViewOptions(options);

    if (dataLength >= 12) {
      setChartType("line");
      setSelectedView("line");
    } else if (dataLength <= 6 && uniqueValues <= 6 && dataLength > 0) {
      setChartType("pie");
      setSelectedView("pie");
    } else if (dataLength > 0) {
      setChartType("bar");
      setSelectedView("bar");
    } else {
      setChartType("bar");
      setSelectedView("bar");
    }
  };

  const handleChartTypeChange = (type) => {
    setChartType(type);
    setSelectedView(type);
  };

  const validData = Array.isArray(data) && data.length > 0 ? data : [];

  const renderChart = () => {
    if (!validData || validData.length === 0) {
      return (
        <div className="chart-empty-state">
          <div className="empty-icon">📊</div>
          <h3>No Data Available</h3>
          <p>Add some data to see charts here.</p>
        </div>
      );
    }

    const commonProps = {
      data: validData,
      margin: { top: 10, right: 30, left: 0, bottom: 0 },
    };

    const tooltipStyle = {
      contentStyle: {
        borderRadius: "12px",
        border: "1px solid var(--border-color)",
        background: "var(--surface)",
        boxShadow: "0 8px 24px var(--shadow-color)",
        color: "var(--text)",
      },
      cursor: { fill: "rgba(37,99,235,0.05)" },
    };

    const legendStyle = {
      wrapperStyle: {
        paddingTop: "12px",
        color: "var(--text-muted)",
      },
    };

    switch (chartType) {
      case "line":
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />}
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border-color)" }}
              tickLine={{ stroke: "var(--border-color)" }}
            />
            <YAxis 
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border-color)" }}
              tickLine={{ stroke: "var(--border-color)" }}
            />
            {showTooltip && <Tooltip {...tooltipStyle} />}
            {showLegend && <Legend {...legendStyle} />}
            <Line
              type="monotone"
              dataKey={yAxisKey}
              stroke={color}
              strokeWidth={3}
              dot={{ r: 5, fill: color }}
              activeDot={{ r: 8 }}
              isAnimationActive={animate}
            />
            {yAxisKey2 && (
              <Line
                type="monotone"
                dataKey={yAxisKey2}
                stroke={color2}
                strokeWidth={3}
                dot={{ r: 5, fill: color2 }}
                activeDot={{ r: 8 }}
                isAnimationActive={animate}
              />
            )}
          </LineChart>
        );

      case "area":
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />}
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border-color)" }}
              tickLine={{ stroke: "var(--border-color)" }}
            />
            <YAxis 
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border-color)" }}
              tickLine={{ stroke: "var(--border-color)" }}
            />
            {showTooltip && <Tooltip {...tooltipStyle} />}
            {showLegend && <Legend {...legendStyle} />}
            <Area
              type="monotone"
              dataKey={yAxisKey}
              stroke={color}
              fill={color}
              fillOpacity={0.2}
              isAnimationActive={animate}
            />
            {yAxisKey2 && (
              <Area
                type="monotone"
                dataKey={yAxisKey2}
                stroke={color2}
                fill={color2}
                fillOpacity={0.2}
                isAnimationActive={animate}
              />
            )}
          </AreaChart>
        );

      case "bar":
        return (
          <BarChart {...commonProps} barSize={yAxisKey2 ? 20 : 40}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />}
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border-color)" }}
              tickLine={{ stroke: "var(--border-color)" }}
            />
            <YAxis 
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={{ stroke: "var(--border-color)" }}
              tickLine={{ stroke: "var(--border-color)" }}
            />
            {showTooltip && <Tooltip {...tooltipStyle} />}
            {showLegend && <Legend {...legendStyle} />}
            <Bar
              dataKey={yAxisKey}
              fill={color}
              radius={[8, 8, 0, 0]}
              isAnimationActive={animate}
            />
            {yAxisKey2 && (
              <Bar
                dataKey={yAxisKey2}
                fill={color2}
                radius={[8, 8, 0, 0]}
                isAnimationActive={animate}
              />
            )}
          </BarChart>
        );

      case "pie":
        return (
          <PieChart>
            <Pie
              data={validData}
              dataKey={yAxisKey}
              nameKey={xAxisKey}
              outerRadius={120}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              labelLine={true}
              isAnimationActive={animate}
            >
              {validData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            {showTooltip && <Tooltip {...tooltipStyle} />}
            {showLegend && <Legend {...legendStyle} />}
          </PieChart>
        );

      default:
        return (
          <div className="chart-empty-state">
            <p>Unsupported chart type</p>
          </div>
        );
    }
  };

  return (
    <div className="smart-chart">
      <div className="chart-header">
        <div className="chart-title-section">
          <h2>{title}</h2>
          <p className="chart-subtitle">
            {validData.length > 0 
              ? `${validData.length} data points • ${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`
              : "No data available"
            }
          </p>
        </div>

        {validData.length > 0 && viewOptions.length > 1 && (
          <div className="chart-controls">
            <div className="chart-type-selector">
              {viewOptions.map((option) => (
                <button
                  key={option.type}
                  className={`chart-type-btn ${selectedView === option.type ? "active" : ""}`}
                  onClick={() => handleChartTypeChange(option.type)}
                  title={`Switch to ${option.label}`}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="chart-wrapper" style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SmartChart;