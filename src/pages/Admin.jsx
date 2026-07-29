// pages/Admin.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaUserCheck,
  FaUserPlus,
  FaChartLine,
  FaSpinner,
  FaSearch,
  FaFilter,
  FaUserCog,
  FaUserFriends,
  FaUserTie,
  FaClock,
  FaDatabase,
  FaServer,
  FaShieldAlt,
  FaUserShield,
  FaDownload,
  FaEye,
  FaEdit,
  FaTrash,
  FaBan,
  FaCheckCircle,
} from "react-icons/fa";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SmartChart from "../components/SmartChart";
import EditUserModal from "../components/EditUserModal";
import ViewUserModal from "../components/ViewUserModal";
import api from "../services/api";
import { useNotifications } from "../contexts/NotificationContext";
import "./Admin.css";

function Admin() {
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [userGrowth, setUserGrowth] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    newUsersThisMonth: 0,
    premiumUsers: 0,
  });
  const [userAnalytics, setUserAnalytics] = useState({
    active24h: 0,
    active7d: 0,
    engagementRate: 0,
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user || user.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const [usersRes, statsRes, growthRes] = await Promise.all([
        api.get("/admin/users", config),
        api.get("/admin/stats", config),
        api.get("/admin/user-growth", config),
      ]);

      const usersData = usersRes.data?.data || usersRes.data || [];
      
      // 🔥 FILTER: Remove admin users from the list
      const regularUsers = usersData.filter(user => user.role !== "admin");
      
      const statsData = statsRes.data?.data || statsRes.data || {};
      const growthData = growthRes.data?.data || [];

      setUsers(regularUsers);
      setUserGrowth(growthData);
      setStats({
        totalUsers: statsData.totalUsers || 0,
        activeUsers: statsData.activeUsers || 0,
        newUsersThisMonth: statsData.newUsersThisMonth || 0,
        premiumUsers: statsData.premiumUsers || 0,
      });

      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const active24h = regularUsers.filter(u => u.lastActive && new Date(u.lastActive) > oneDayAgo);
      const active7d = regularUsers.filter(u => u.lastActive && new Date(u.lastActive) > oneWeekAgo);

      setUserAnalytics({
        active24h: active24h.length,
        active7d: active7d.length,
        engagementRate: regularUsers.length > 0 ? Math.round((active7d.length / regularUsers.length) * 100) : 0,
      });

      if (addNotification) {
        addNotification({
          type: "success",
          title: "Admin Data Loaded",
          message: `${regularUsers.length} users loaded successfully.`,
        });
      }
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId, formData) => {
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await api.put(`/admin/users/${userId}`, formData, config);
      
      await fetchData();

      if (addNotification) {
        addNotification({
          type: "success",
          title: "User Updated",
          message: "User details updated successfully.",
        });
      }
      
      setShowEditModal(false);
      setSelectedUser(null);
    } catch (err) {
      console.error("Update error:", err);
      if (addNotification) {
        addNotification({
          type: "error",
          title: "Update Failed",
          message: err.response?.data?.message || "Failed to update user",
        });
      }
      throw err;
    }
  };

  const handleUserAction = async (userId, action) => {
    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await api.put(`/admin/users/${userId}/${action}`, {}, config);
      
      await fetchData();

      if (addNotification) {
        addNotification({
          type: "success",
          title: `User ${action === "activate" ? "Activated" : "Suspended"}`,
          message: `User has been ${action === "activate" ? "activated" : "suspended"} successfully.`,
        });
      }
    } catch (err) {
      console.error("Error:", err);
      if (addNotification) {
        addNotification({
          type: "error",
          title: "Action Failed",
          message: err.response?.data?.message || "Something went wrong",
        });
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await api.delete(`/admin/users/${userId}`, config);
      
      await fetchData();

      if (addNotification) {
        addNotification({
          type: "warning",
          title: "User Deleted",
          message: "User has been removed from the system.",
        });
      }
    } catch (err) {
      console.error("Error:", err);
      if (addNotification) {
        addNotification({
          type: "error",
          title: "Delete Failed",
          message: err.response?.data?.message || "Something went wrong",
        });
      }
    }
  };

  const exportUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get("/admin/export-users", {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `users_export_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      if (addNotification) {
        addNotification({
          type: "success",
          title: "Export Successful",
          message: "Users data exported successfully.",
        });
      }
    } catch (err) {
      console.error("Export error:", err);
      if (addNotification) {
        addNotification({
          type: "error",
          title: "Export Failed",
          message: "Failed to export user data.",
        });
      }
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const openViewModal = (user) => {
    setSelectedUser(user);
    setShowViewModal(true);
  };

  const getStatusBadge = (status) => {
    if (status === "active" || status === true) {
      return <span className="status-badge active"><FaCheckCircle /> Active</span>;
    } else if (status === "suspended") {
      return <span className="status-badge suspended"><FaBan /> Suspended</span>;
    } else {
      return <span className="status-badge inactive">⚪ Inactive</span>;
    }
  };

  const getRoleBadge = (role) => {
    if (role === "admin") {
      return <span className="role-badge admin"><FaUserTie /> Admin</span>;
    } else if (role === "premium") {
      return <span className="role-badge premium">⭐ Premium</span>;
    } else {
      return <span className="role-badge user"><FaUserFriends /> User</span>;
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    try {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Invalid Date";
    }
  };

  const getTimeSince = (date) => {
    if (!date) return "Never";
    try {
      const now = new Date();
      const diff = now - new Date(date);
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return "Just now";
      if (minutes < 60) return `${minutes}m ago`;
      if (hours < 24) return `${hours}h ago`;
      if (days < 7) return `${days}d ago`;
      return formatDate(date);
    } catch {
      return "Invalid Date";
    }
  };

  // 🔥 FILTER: Only show regular users (non-admin) in the table
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || user.status === filterStatus;
    // 🔥 Ensure we only show non-admin users
    const isNotAdmin = user.role !== "admin";
    return matchesSearch && matchesStatus && isNotAdmin;
  });

  if (loading) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="main admin-loading">
          <div className="loading-spinner">
            <FaSpinner className="spinner" />
            <p>Loading Admin Dashboard...</p>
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
          <div className="admin-error-state">
            <h2>⚠️ Error</h2>
            <p>{error}</p>
            <button onClick={fetchData} className="retry-btn">Retry</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="main admin-dashboard">
        <Navbar title="Admin Dashboard" />

        <div className="admin-welcome-banner">
          <div className="welcome-content">
            <h2>👋 Welcome back, Admin!</h2>
            <p>Here's what's happening with your platform today.</p>
          </div>
          <div className="welcome-stats">
            <div className="welcome-stat">
              <span className="stat-number">{stats.totalUsers}</span>
              <span className="stat-label">Total Users</span>
            </div>
            <div className="welcome-stat">
              <span className="stat-number">{stats.activeUsers}</span>
              <span className="stat-label">Active Now</span>
            </div>
            <div className="welcome-stat">
              <span className="stat-number">{stats.newUsersThisMonth}</span>
              <span className="stat-label">New This Month</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="admin-stats">
          <div className="admin-stat-card" style={{ borderLeftColor: "#2563eb" }}>
            <div className="admin-stat-icon" style={{ background: "#2563eb" }}><FaUsers /></div>
            <div className="admin-stat-info">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="admin-stat-card" style={{ borderLeftColor: "#22c55e" }}>
            <div className="admin-stat-icon" style={{ background: "#22c55e" }}><FaUserCheck /></div>
            <div className="admin-stat-info">
              <h3>{stats.activeUsers}</h3>
              <p>Active Users</p>
            </div>
          </div>
          <div className="admin-stat-card" style={{ borderLeftColor: "#8b5cf6" }}>
            <div className="admin-stat-icon" style={{ background: "#8b5cf6" }}><FaUserPlus /></div>
            <div className="admin-stat-info">
              <h3>{stats.newUsersThisMonth}</h3>
              <p>New This Month</p>
            </div>
          </div>
          <div className="admin-stat-card" style={{ borderLeftColor: "#f59e0b" }}>
            <div className="admin-stat-icon" style={{ background: "#f59e0b" }}><FaUserCog /></div>
            <div className="admin-stat-info">
              <h3>{stats.premiumUsers}</h3>
              <p>Premium Users</p>
            </div>
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>📈 User Growth</h2>
          </div>
          {userGrowth.length > 0 ? (
            <SmartChart
              title="Monthly User Growth"
              data={userGrowth}
              xAxisKey="month"
              yAxisKey="users"
              color="#8b5cf6"
              height={280}
            />
          ) : (
            <div className="chart-empty-state">
              <p>No growth data available yet</p>
            </div>
          )}
        </div>

        {/* User Analytics */}
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>📊 User Activity Analytics</h2>
          </div>
          <div className="analytics-grid">
            <div className="analytics-card">
              <div className="analytics-icon" style={{ background: "#2563eb" }}><FaUsers /></div>
              <div className="analytics-info">
                <h4>Total Users</h4>
                <p>{users.length}</p>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon" style={{ background: "#22c55e" }}><FaUserCheck /></div>
              <div className="analytics-info">
                <h4>Active Today (24h)</h4>
                <p>{userAnalytics.active24h || 0}</p>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon" style={{ background: "#8b5cf6" }}><FaClock /></div>
              <div className="analytics-info">
                <h4>Active This Week (7d)</h4>
                <p>{userAnalytics.active7d || 0}</p>
              </div>
            </div>
            <div className="analytics-card">
              <div className="analytics-icon" style={{ background: "#f59e0b" }}><FaChartLine /></div>
              <div className="analytics-info">
                <h4>Engagement Rate</h4>
                <p>{userAnalytics.engagementRate || 0}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* User Management */}
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>👥 User Management</h2>
            <div className="admin-actions">
              <button className="admin-export-btn" onClick={exportUsers}>
                <FaDownload /> Export Users
              </button>
            </div>
          </div>

          <div className="admin-filters">
            <div className="search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-box">
              <FaFilter />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Last Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      <div className="empty-icon">👤</div>
                      <h3>No Users Found</h3>
                      <p>All users are admins or no users registered yet.</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small" style={{ background: user.avatarColor || "#2563eb" }}>
                            {user.name?.charAt(0).toUpperCase() || "U"}
                          </div>
                          <span className="user-name">{user.name || "Unknown"}</span>
                        </div>
                      </td>
                      <td>{user.email || "No email"}</td>
                      <td>{getRoleBadge(user.role)}</td>
                      <td>{getStatusBadge(user.status || user.isActive)}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>{user.lastActive ? getTimeSince(user.lastActive) : "Never"}</td>
                      <td>
                        <div className="admin-actions-cell">
                          <button 
                            className="action-btn view" 
                            onClick={() => openViewModal(user)} 
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          <button 
                            className="action-btn edit" 
                            onClick={() => openEditModal(user)} 
                            title="Edit User"
                          >
                            <FaEdit />
                          </button>
                          {user.status !== "suspended" && user.role !== "admin" && (
                            <button 
                              className="action-btn suspend" 
                              onClick={() => handleUserAction(user._id, "suspend")} 
                              title="Suspend"
                            >
                              <FaBan />
                            </button>
                          )}
                          {user.status === "suspended" && (
                            <button 
                              className="action-btn activate" 
                              onClick={() => handleUserAction(user._id, "activate")} 
                              title="Activate"
                            >
                              <FaCheckCircle />
                            </button>
                          )}
                          {user.role !== "admin" && (
                            <button 
                              className="action-btn delete" 
                              onClick={() => handleDeleteUser(user._id)} 
                              title="Delete"
                            >
                              <FaTrash />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="admin-table-footer">
            <span>Showing {filteredUsers.length} of {users.length} regular users</span>
          </div>
        </div>

        {/* System Status */}
        <div className="admin-section">
          <div className="admin-section-header">
            <h2>🖥️ System Status</h2>
          </div>
          <div className="system-status-grid">
            <div className="status-item">
              <FaDatabase /> <span>Database</span>
              <span className="status-badge active">Connected</span>
            </div>
            <div className="status-item">
              <FaServer /> <span>Server</span>
              <span className="status-badge active">Running</span>
            </div>
            <div className="status-item">
              <FaShieldAlt /> <span>Security</span>
              <span className="status-badge active">Protected</span>
            </div>
            <div className="status-item">
              <FaUserShield /> <span>Admin Access</span>
              <span className="status-badge active">Granted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <EditUserModal
          user={selectedUser}
          onClose={() => {
            setShowEditModal(false);
            setSelectedUser(null);
          }}
          onUpdate={handleUpdateUser}
        />
      )}

      {/* View User Modal */}
      {showViewModal && selectedUser && (
        <ViewUserModal
          user={selectedUser}
          onClose={() => {
            setShowViewModal(false);
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
}

export default Admin;