// components/EditUserModal.jsx
import { useState, useEffect } from "react";
import { FaTimes, FaSave, FaEye, FaEyeSlash } from "react-icons/fa";
import "./EditUserModal.css";

function EditUserModal({ user, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active",
    isActive: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [resetPassword, setResetPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "user",
        status: user.status || "active",
        isActive: user.isActive !== undefined ? user.isActive : true,
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onUpdate(user._id, formData);
      onClose();
    } catch (err) {
      console.error("Update error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!password || password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await onUpdate(user._id, { ...formData, newPassword: password });
      setPassword("");
      setResetPassword(false);
      alert("Password reset successfully!");
    } catch (err) {
      console.error("Password reset error:", err);
      alert("Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="edit-modal-overlay" onClick={onClose}>
      <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="edit-modal-header">
          <h2>✏️ Edit User</h2>
          <button className="edit-modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="edit-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="edit-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter full name"
              />
            </div>

            <div className="edit-form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter email address"
              />
            </div>

            <div className="edit-form-row">
              <div className="edit-form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="user">User</option>
                  <option value="premium">Premium</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="edit-form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="edit-form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                Account Active
              </label>
            </div>

            {/* Password Reset Section */}
            <div className="edit-password-section">
              <button
                type="button"
                className="edit-password-toggle"
                onClick={() => setResetPassword(!resetPassword)}
              >
                🔑 {resetPassword ? "Cancel Password Reset" : "Reset Password"}
              </button>

              {resetPassword && (
                <div className="edit-password-input">
                  <label>New Password</label>
                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password (min 6 chars)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength="6"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="edit-password-reset-btn"
                    onClick={handlePasswordReset}
                    disabled={loading}
                  >
                    {loading ? "Resetting..." : "Reset Password"}
                  </button>
                </div>
              )}
            </div>

            <div className="edit-modal-actions">
              <button type="button" className="edit-cancel-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="edit-save-btn" disabled={loading}>
                {loading ? "Saving..." : <><FaSave /> Save Changes</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditUserModal;