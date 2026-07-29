// components/Sidebar.jsx
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaMoneyBillWave,
  FaWallet,
  FaPiggyBank,
  FaChartPie,
  FaFileInvoiceDollar,
  FaChartLine,
  FaSignOutAlt,
  FaUserCog,
  FaUsersCog,
} from "react-icons/fa";
import { useTheme } from "../contexts/ThemeContext";
import "./Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const { sidebarCollapsed } = useTheme();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const isAdmin = user.role === "admin";

  // 🔥 ADMIN menu - only Admin Dashboard
  // Regular user menu - full finance menu
  const menuItems = isAdmin 
    ? [
        { name: "Admin Dashboard", path: "/admin", icon: <FaUsersCog /> },
      ]
    : [
        { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
        { name: "Expenses", path: "/expenses", icon: <FaMoneyBillWave /> },
        { name: "Income", path: "/income", icon: <FaWallet /> },
        { name: "Budget", path: "/budget", icon: <FaChartPie /> },
        { name: "Savings", path: "/savings", icon: <FaPiggyBank /> },
        { name: "Bills", path: "/bills", icon: <FaFileInvoiceDollar /> },
        { name: "Analytics", path: "/analytics", icon: <FaChartLine /> },
      ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">💰</div>
        {!sidebarCollapsed && (
          <div>
            <h2>Smart<span>Finance</span></h2>
            <p>{isAdmin ? "Admin Panel" : "Personal Finance"}</p>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {!sidebarCollapsed && <div className="nav-label">{isAdmin ? "Admin" : "Menu"}</div>}
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => (isActive ? "active-link" : "")}
            data-tooltip={item.name}
          >
            {item.icon}
            {!sidebarCollapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {!sidebarCollapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-divider"></div>
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="sidebar-user-info">
              <strong>{user.name || "User"}</strong>
              <span>{user.email || "user@email.com"}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;