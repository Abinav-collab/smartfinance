import { useEffect, useState } from "react";
import api from "../services/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import FinanceChart from "../components/FinanceChart";

import {
  FaWallet,
  FaMoneyBillWave,
  FaChartLine,
  FaPiggyBank,
  FaFileInvoiceDollar,
} from "react-icons/fa";

import "./Dashboard.css";

function Dashboard() {
  const [data, setData] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    totalSavings: 0,
    pendingBills: 0,
    monthlyChart: [],
  });


  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await api.get("/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setData(res.data);
    } catch (err) {
      console.error("Dashboard Error:", err);
    }
  };

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="main">

        <Navbar title="Dashboard" />

        {/* Dashboard Cards */}

        <div className="cards">

          <StatCard
            title="Income"
            value={data.totalIncome}
            icon={<FaWallet color="#22c55e" />}
          />

          <StatCard
            title="Expenses"
            value={data.totalExpense}
            icon={<FaMoneyBillWave color="#ef4444" />}
          />

          <StatCard
            title="Balance"
            value={data.balance}
            icon={<FaChartLine color="#2563eb" />}
          />

          <StatCard
            title="Savings"
            value={data.totalSavings}
            icon={<FaPiggyBank color="#f59e0b" />}
          />

          <StatCard
            title="Bills"
            value={data.pendingBills}
            icon={<FaFileInvoiceDollar color="#8b5cf6" />}
          />

        </div>

        {/* Finance Chart */}

        <div className="chart-section">

        <FinanceChart
    title="Monthly Income vs Expenses"
    data={data.monthlyChart}
       chartType="bar"
/>

        </div>

      </div>
    </div>
  );
}

export default Dashboard;