// contexts/NotificationContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [budgetCheckInterval, setBudgetCheckInterval] = useState(null);

  // Load notifications from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("notifications");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNotifications(parsed);
        setUnreadCount(parsed.filter((n) => !n.read).length);
      } catch {
        setNotifications(getDefaultNotifications());
      }
    } else {
      setNotifications(getDefaultNotifications());
    }

    // Start budget checking
    checkBudgets();
    const interval = setInterval(checkBudgets, 60000); // Check every minute
    setBudgetCheckInterval(interval);

    return () => {
      if (budgetCheckInterval) {
        clearInterval(budgetCheckInterval);
      }
    };
  }, []);

  // Save to localStorage whenever notifications change
  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
    setUnreadCount(notifications.filter((n) => !n.read).length);
  }, [notifications]);

  const getDefaultNotifications = () => [
    {
      id: 1,
      type: "success",
      title: "Welcome to Smart Finance! 🎉",
      message: "Start managing your finances like a pro.",
      time: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      read: false,
    },
  ];

  // 🔥 NEW: Check budgets and send alerts
  const checkBudgets = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      // Fetch budgets and expenses
      const [budgetsRes, expensesRes] = await Promise.all([
        api.get("/budgets", config),
        api.get("/expenses", config),
      ]);

      const budgets = budgetsRes.data || [];
      const expenses = expensesRes.data || [];

      // Get current month expenses
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const monthlyExpenses = expenses.filter(exp => {
        const date = new Date(exp.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      });

      // Group expenses by category
      const categoryTotals = {};
      monthlyExpenses.forEach(exp => {
        const category = exp.category || "Uncategorized";
        categoryTotals[category] = (categoryTotals[category] || 0) + exp.amount;
      });

      // Check each budget
      budgets.forEach(budget => {
        const category = budget.category;
        const limit = budget.limit || 0;
        const spent = categoryTotals[category] || 0;
        const percentage = limit > 0 ? (spent / limit) * 100 : 0;

        // Check if already notified for this budget
        const alreadyNotified = notifications.some(n => 
          n.type === "warning" && 
          n.title.includes(category) &&
          !n.read
        );

        if (percentage >= 100 && !alreadyNotified) {
          // 💰 Budget Exceeded!
          addNotification({
            type: "error",
            title: `🚨 Budget Exceeded! - ${category}`,
            message: `You've exceeded your ${category} budget of ₹${limit.toLocaleString()}. Spent: ₹${spent.toLocaleString()}`,
          });
        } else if (percentage >= 80 && !alreadyNotified) {
          // ⚠️ Budget Alert - 80% used
          addNotification({
            type: "warning",
            title: `⚠️ Budget Alert - ${category}`,
            message: `You've used ${Math.round(percentage)}% of your ${category} budget (₹${spent.toLocaleString()}/${limit.toLocaleString()})`,
          });
        } else if (percentage >= 50 && !alreadyNotified) {
          // ℹ️ Budget Info - 50% used
          const halfNotified = notifications.some(n => 
            n.type === "info" && 
            n.title.includes(category) &&
            n.title.includes("50%")
          );
          if (!halfNotified) {
            addNotification({
              type: "info",
              title: `ℹ️ Budget Update - ${category}`,
              message: `You've used ${Math.round(percentage)}% of your ${category} budget (₹${spent.toLocaleString()}/${limit.toLocaleString()})`,
            });
          }
        }
      });
    } catch (err) {
      console.error("❌ Error checking budgets:", err);
    }
  };

  // Add a new notification
  const addNotification = (notification) => {
    const newNotif = {
      id: Date.now(),
      time: new Date().toISOString(),
      read: false,
      ...notification,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    
    // Show browser notification if permitted
    if (Notification.permission === "granted") {
      new Notification(notification.title, {
        body: notification.message,
        icon: "💰",
      });
    }
  };

  // Mark a notification as read
  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notif) => ({ ...notif, read: true }))
    );
  };

  // Delete a notification
  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  };

  // Clear all notifications
  const clearAll = () => {
    setNotifications([]);
  };

  // Request browser notification permission
  const requestNotificationPermission = () => {
    if ("Notification" in window) {
      Notification.requestPermission();
    }
  };

  const value = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    checkBudgets,
    requestNotificationPermission,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }
  return context;
}