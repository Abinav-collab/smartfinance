// server/controllers/dashboardController.js
import Expense from "../models/Expense.js";
import Income from "../models/Income.js";
import Bill from "../models/Bill.js";
import Savings from "../models/Savings.js";

export const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get totals
    const expenses = await Expense.find({ userId });
    const income = await Income.find({ userId });
    const bills = await Bill.find({ userId });
    const savings = await Savings.find({ userId });

    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
    const balance = totalIncome - totalExpense;
    const totalSavings = savings.reduce((sum, s) => sum + (s.savedAmount || 0), 0);
    const pendingBills = bills.filter(b => b.status === "Pending").length;

    // Monthly chart data (last 6 months)
    const monthlyData = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = month.toLocaleString("default", { month: "short" });
      
      const monthExpenses = expenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
      });
      
      const monthIncome = income.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
      });

      monthlyData.push({
        month: monthName,
        expense: monthExpenses.reduce((sum, e) => sum + e.amount, 0),
        income: monthIncome.reduce((sum, i) => sum + i.amount, 0),
      });
    }

    res.json({
      totalIncome,
      totalExpense,
      balance,
      totalSavings,
      pendingBills,
      monthlyChart: monthlyData,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};