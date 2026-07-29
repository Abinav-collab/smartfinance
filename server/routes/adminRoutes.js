// server/routes/adminRoutes.js
import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { authMiddleware, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Get all users
router.get("/users", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
});

// 🟡 NEW: Get single user by ID
router.get("/users/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
});

// 🟡 NEW: Update user (admin override)
router.put("/users/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, email, role, isActive, status } = req.body;
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent editing admin users
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot edit admin user",
      });
    }

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (status) user.status = status;

    await user.save();

    const updatedUser = await User.findById(userId).select("-password");

    res.json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
});

// 🟡 NEW: Reset user password (admin override)
router.put("/users/:id/reset-password", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { newPassword } = req.body;
    const userId = req.params.id;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent resetting admin passwords
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot reset admin user password",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reset password",
    });
  }
});

// Get admin stats
router.get("/stats", authMiddleware, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({
      isActive: true,
      status: "active",
    });
    const inactiveUsers = await User.countDocuments({
      isActive: false,
    });
    const suspendedUsers = await User.countDocuments({
      status: "suspended",
    });
    const adminUsers = await User.countDocuments({
      role: "admin",
    });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        suspendedUsers,
        adminUsers,
        newUsersThisMonth,
        premiumUsers: 0,
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stats",
    });
  }
});

// Get user growth data
router.get("/user-growth", authMiddleware, adminOnly, async (req, res) => {
  try {
    const now = new Date();
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const growth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    const result = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = d.getMonth();
      const year = d.getFullYear();
      
      const existing = growth.find(g => g._id.year === year && g._id.month === month + 1);
      result.unshift({
        month: `${monthNames[month]} ${year}`,
        users: existing ? existing.count : 0
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error("Error fetching user growth:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user growth data",
    });
  }
});

// Export users as CSV
router.get("/export-users", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    const headers = [
      "Name",
      "Email",
      "Role",
      "Status",
      "Joined Date",
      "Last Active",
      "Total Expenses",
      "Total Income"
    ];

    const rows = users.map(user => [
      user.name || "",
      user.email || "",
      user.role || "user",
      user.status || "active",
      user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "",
      user.lastActive ? new Date(user.lastActive).toLocaleDateString() : "Never",
      user.totalExpenses || 0,
      user.totalIncome || 0
    ]);

    let csv = headers.join(",") + "\n";
    rows.forEach(row => {
      csv += row.join(",") + "\n";
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=users_export_${new Date().toISOString().split("T")[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Error exporting users:", error);
    res.status(500).json({
      success: false,
      message: "Failed to export users",
    });
  }
});

// Activate user
router.put("/users/:id/activate", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot modify admin user",
      });
    }

    user.isActive = true;
    user.status = "active";
    await user.save();

    res.json({
      success: true,
      message: "User activated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error activating user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to activate user",
    });
  }
});

// Suspend user
router.put("/users/:id/suspend", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot modify admin user",
      });
    }

    user.isActive = false;
    user.status = "suspended";
    await user.save();

    res.json({
      success: true,
      message: "User suspended successfully",
      data: user,
    });
  } catch (error) {
    console.error("Error suspending user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to suspend user",
    });
  }
});

// Delete user
router.delete("/users/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete admin user",
      });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
});

// Activity logs
router.get("/activity-logs", authMiddleware, adminOnly, async (req, res) => {
  try {
    const logs = [
      {
        type: "login",
        message: "Admin logged in",
        user: "Super Admin",
        timestamp: new Date(),
      },
      {
        type: "register",
        message: "New user registered",
        user: "System",
        timestamp: new Date(Date.now() - 3600000),
      },
    ];

    res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch activity logs",
    });
  }
});

export default router;