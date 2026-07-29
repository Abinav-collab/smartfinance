// pages/Analytics.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AnalyticsToolbar from "../components/analytics/AnalyticsToolbar";
import AnalyticsStats from "../components/analytics/AnalyticsStats";
import SmartChart from "../components/SmartChart";
import api from "../services/api";
import "./Dashboard.css";

function Analytics() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataset, setDataset] = useState("expenses");
  const [groupBy, setGroupBy] = useState("category");
  const [chartData, setChartData] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    highest: 0,
    average: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchAnalytics();
  }, [dataset, groupBy]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          dataset,
          chartType: "bar",
          groupBy,
        },
      };

      console.log("📊 Fetching analytics with:", { dataset, groupBy });
      
      const res = await api.get("/analytics", config);
      console.log("📊 Full response:", res);
      console.log("📊 Response data:", res.data);

      // 🔥 FIX: Better data extraction
      let data = [];
      let statsData = { total: 0, highest: 0, average: 0 };

      // If response has data
      if (res.data) {
        // Case 1: { data: [...], stats: {...} }
        if (res.data.data && Array.isArray(res.data.data)) {
          data = res.data.data;
          if (res.data.stats) {
            statsData = res.data.stats;
          }
        }
        // Case 2: { data: [...], total: ..., highest: ..., average: ... }
        else if (res.data.data && Array.isArray(res.data.data)) {
          data = res.data.data;
          statsData = {
            total: res.data.total || 0,
            highest: res.data.highest || 0,
            average: res.data.average || 0,
          };
        }
        // Case 3: The response is directly the array
        else if (Array.isArray(res.data)) {
          data = res.data;
          // Calculate stats from data
          if (data.length > 0) {
            const values = data.map(item => item.value || 0);
            statsData = {
              total: values.reduce((a, b) => a + b, 0),
              highest: Math.max(...values),
              average: values.reduce((a, b) => a + b, 0) / values.length,
            };
          }
        }
        // Case 4: Response has data and stats at top level
        else if (res.data.total !== undefined) {
          statsData = {
            total: res.data.total || 0,
            highest: res.data.highest || 0,
            average: res.data.average || 0,
          };
          data = res.data.data || [];
        }
        // Case 5: Try to find any array in the response
        else if (typeof res.data === 'object') {
          const arrayKey = Object.keys(res.data).find(key => Array.isArray(res.data[key]));
          if (arrayKey) {
            data = res.data[arrayKey];
            if (data.length > 0) {
              const values = data.map(item => item.value || item.amount || 0);
              statsData = {
                total: values.reduce((a, b) => a + b, 0),
                highest: Math.max(...values),
                average: values.reduce((a, b) => a + b, 0) / values.length,
              };
            }
          }
        }
      }

      console.log("📊 Processed data:", data);
      console.log("📊 Stats:", statsData);

      setChartData(data);
      setStats({
        total: statsData.total || 0,
        highest: statsData.highest || 0,
        average: statsData.average || 0,
      });
    } catch (err) {
      console.error("❌ Error fetching analytics:", err);
      setError(err.response?.data?.message || err.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleDatasetChange = (newDataset) => {
    setDataset(newDataset);
  };

  const handleGroupByChange = (newGroupBy) => {
    setGroupBy(newGroupBy);
  };

  if (loading) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Analytics" />
          <div className="analytics-loading">
            <div className="spinner"></div>
            <p>Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main">
          <Navbar title="Analytics" />
          <div className="analytics-error">
            <span className="error-icon">⚠️</span>
            <h3>Error Loading Analytics</h3>
            <p>{error}</p>
            <button onClick={fetchAnalytics} className="retry-btn">
              🔄 Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="main">
        <Navbar title="Analytics" />

        <AnalyticsToolbar
          dataset={dataset}
          setDataset={handleDatasetChange}
          groupBy={groupBy}
          setGroupBy={handleGroupByChange}
        />

        <AnalyticsStats stats={stats} />

        {chartData.length === 0 ? (
          <div className="analytics-empty">
            <span className="empty-icon">📊</span>
            <h3>No Data Available</h3>
            <p>Try adding some expenses or income first.</p>
          </div>
        ) : (
          <SmartChart
            title={`${dataset.toUpperCase()} Analytics`}
            data={chartData}
            xAxisKey="name"
            yAxisKey="value"
            color="#2563eb"
            defaultChartType="auto"
          />
        )}
      </div>
    </div>
  );
}

export default Analytics;