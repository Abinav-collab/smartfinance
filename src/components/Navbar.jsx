// components/Navbar.jsx
import { FaMoon, FaSun, FaBars, FaTimes, FaBell } from "react-icons/fa";
import { useTheme } from "../contexts/ThemeContext";
import NotificationBell from "./NotificationBell";
import "./Navbar.css";

function Navbar({ title = "Dashboard" }) {
  const { theme, toggleTheme, toggleSidebar, sidebarCollapsed } = useTheme();
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const hour = new Date().getHours();
  let greeting = "Good Evening";
  let emoji = "🌙";

  if (hour < 12) {
    greeting = "Good Morning";
    emoji = "☀️";
  } else if (hour < 17) {
    greeting = "Good Afternoon";
    emoji = "🌤️";
  }

  const subtitles = {
    Dashboard: "Monitor your finances at a glance",
    Expenses: "Track and manage your spending",
    Income: "Keep a record of your earnings",
    Budget: "Plan and control your budget",
    Savings: "Monitor your savings goals",
    Bills: "Manage your upcoming payments",
    Analytics: "Gain insights into your financial performance",
    "Admin Panel": "Manage users and system settings",
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Sidebar Toggle Button */}
        <button 
          className="sidebar-toggle-btn" 
          onClick={toggleSidebar} 
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? <FaBars /> : <FaTimes />}
        </button>

        <div>
          <h1>{title}</h1>
          <p>{subtitles[title] || "Manage your finances effortlessly"}</p>
        </div>
      </div>

      <div className="navbar-right">
        {/* Theme Toggle Button */}
        <button 
          className="theme-toggle-btn" 
          onClick={toggleTheme} 
          title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        >
          {theme === "light" ? <FaMoon /> : <FaSun />}
          <span className="theme-label">{theme === "light" ? "Dark" : "Light"}</span>
        </button>

        <NotificationBell />

        <div className="user-card">
          <div className="user-avatar">
            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="user-details">
            <span className="greeting">
              {emoji} {greeting}
            </span>
            <strong>{user.name || "User"}</strong>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;