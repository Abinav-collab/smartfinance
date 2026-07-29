// components/ViewUserModal.jsx
import { FaTimes, FaUser, FaEnvelope, FaCalendar, FaClock, FaMoneyBillWave, FaWallet, FaUserTag } from "react-icons/fa";
import "./ViewUserModal.css";

function ViewUserModal({ user, onClose }) {
  if (!user) return null;

  const formatDate = (date) => {
    if (!date) return "N/A";
    try {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Invalid Date";
    }
  };

  const getStatusBadge = (status) => {
    if (status === "active" || status === true) {
      return <span className="view-status-badge active">✅ Active</span>;
    } else if (status === "suspended") {
      return <span className="view-status-badge suspended">⛔ Suspended</span>;
    } else {
      return <span className="view-status-badge inactive">⚪ Inactive</span>;
    }
  };

  const getRoleBadge = (role) => {
    if (role === "admin") {
      return <span className="view-role-badge admin">👑 Admin</span>;
    } else if (role === "premium") {
      return <span className="view-role-badge premium">⭐ Premium</span>;
    } else {
      return <span className="view-role-badge user">👤 User</span>;
    }
  };

  return (
    <div className="view-modal-overlay" onClick={onClose}>
      <div className="view-modal" onClick={(e) => e.stopPropagation()}>
        <div className="view-modal-header">
          <h2>👤 User Details</h2>
          <button className="view-modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="view-modal-body">
          {/* User Profile Header */}
          <div className="view-user-profile">
            <div className="view-user-avatar" style={{ background: user.avatarColor || "#2563eb" }}>
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="view-user-info">
              <h3>{user.name || "Unknown"}</h3>
              <p>{user.email || "No email"}</p>
              <div className="view-user-badges">
                {getRoleBadge(user.role)}
                {getStatusBadge(user.status || user.isActive)}
              </div>
            </div>
          </div>

          {/* User Details Grid */}
          <div className="view-details-grid">
            <div className="view-detail-item">
              <div className="view-detail-icon"><FaUser /></div>
              <div className="view-detail-content">
                <label>Full Name</label>
                <p>{user.name || "N/A"}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaEnvelope /></div>
              <div className="view-detail-content">
                <label>Email Address</label>
                <p>{user.email || "N/A"}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaUserTag /></div>
              <div className="view-detail-content">
                <label>Role</label>
                <p>{user.role || "user"}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaCalendar /></div>
              <div className="view-detail-content">
                <label>Member Since</label>
                <p>{formatDate(user.createdAt)}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaClock /></div>
              <div className="view-detail-content">
                <label>Last Active</label>
                <p>{user.lastActive ? formatDate(user.lastActive) : "Never"}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaMoneyBillWave /></div>
              <div className="view-detail-content">
                <label>Total Expenses</label>
                <p>₹ {user.totalExpenses?.toLocaleString() || "0"}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaWallet /></div>
              <div className="view-detail-content">
                <label>Total Income</label>
                <p>₹ {user.totalIncome?.toLocaleString() || "0"}</p>
              </div>
            </div>

            <div className="view-detail-item">
              <div className="view-detail-icon"><FaUserTag /></div>
              <div className="view-detail-content">
                <label>User ID</label>
                <p className="view-user-id">{user._id || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="view-modal-footer">
            <button className="view-close-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewUserModal;