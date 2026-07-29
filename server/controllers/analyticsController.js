// server/controllers/analyticsController.js
import Expense from "../models/Expense.js";
import Income from "../models/Income.js";

export const getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { dataset = "expenses", chartType = "bar", groupBy = "category" } = req.query;

    let data = [];
    let stats = { total: 0, highest: 0, average: 0 };

    if (dataset === "expenses") {
      const expenses = await Expense.find({ userId });
      stats.total = expenses.reduce((sum, e) => sum + e.amount, 0);
      stats.highest = expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0;
      stats.average = expenses.length > 0 ? stats.total / expenses.length : 0;

      if (groupBy === "category") {
        const grouped = expenses.reduce((acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + e.amount;
          return acc;
        }, {});
        data = Object.entries(grouped).map(([name, value]) => ({ name, value }));
      } else {
        // Group by month
        const grouped = expenses.reduce((acc, e) => {
          const month = new Date(e.date).toLocaleString("default", { month: "short" });
          acc[month] = (acc[month] || 0) + e.amount;
          return acc;
        }, {});
        data = Object.entries(grouped).map(([name, value]) => ({ name, value }));
      }
    } else {
      // Income
      const income = await Income.find({ userId });
      stats.total = income.reduce((sum, i) => sum + i.amount, 0);
      stats.highest = income.length > 0 ? Math.max(...income.map(i => i.amount)) : 0;
      stats.average = income.length > 0 ? stats.total / income.length : 0;

      if (groupBy === "category") {
        const grouped = income.reduce((acc, i) => {
          acc[i.source] = (acc[i.source] || 0) + i.amount;
          return acc;
        }, {});
        data = Object.entries(grouped).map(([name, value]) => ({ name, value }));
      } else {
        const grouped = income.reduce((acc, i) => {
          const month = new Date(i.date).toLocaleString("default", { month: "short" });
          acc[month] = (acc[month] || 0) + i.amount;
          return acc;
        }, {});
        data = Object.entries(grouped).map(([name, value]) => ({ name, value }));
      }
    }

    res.json({
      data,
      stats,
      dataset,
      chartType,
      groupBy,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};