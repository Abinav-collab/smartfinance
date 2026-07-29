// server/utils/seedAdmin.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: "admin" });

    if (adminExists) {
      console.log("✅ Admin user already exists");
      console.log(`📧 Email: ${adminExists.email}`);
      return adminExists;
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    const admin = await User.create({
      name: "Super Admin",
      email: "admin@smartfinance.com",
      password: hashedPassword,
      role: "admin",
      isActive: true,
      status: "active",
      lastActive: new Date(),
      avatarColor: "#8b5cf6",
    });

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ Admin user created successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Email: admin@smartfinance.com");
    console.log("🔑 Password: Admin@123");
    console.log("👤 Name: Super Admin");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("⚠️  Please change this password after first login!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    return admin;
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
    throw error;
  }
};

export default seedAdmin;