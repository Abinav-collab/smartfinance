// pages/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaChartBar,
  FaWallet,
  FaBullseye,
  FaArrowRight,
  FaChartLine,
} from "react-icons/fa";

import api from "../services/api";
import "../styles/login.css";

const features = [
  {
    icon: FaChartBar,
    title: "Smart Analytics",
    subtitle: "Understand your money better",
    active: true,
  },
  {
    icon: FaWallet,
    title: "Expense Tracking",
    subtitle: "Track every expense effortlessly",
    active: false,
  },
  {
    icon: FaBullseye,
    title: "Budget Planning",
    subtitle: "Plan budgets and reach your goals",
    active: false,
  },
  {
    icon: FaChartLine,
    title: "Financial Reports",
    subtitle: "Detailed reports and breakdowns",
    active: false,
  },
];

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // 🔥 FIX: Redirect based on role
      if (res.data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="login-page">
      <div className="login-wrapper">

        {/* LEFT HERO */}
        <section className="hero-panel">
          <div className="hero-logo">
            <div className="logo-box">
              <FaChartLine />
            </div>
            <span>Smart Finance Planner</span>
          </div>

          <div className="hero-content">
            <h1>
              Take Control of
              <span>Your Financial Future</span>
            </h1>

            <p>
              Smart insights, simple tools and powerful analytics
              to help you manage, grow and achieve your financial goals.
            </p>

            <div className="feature-list">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className={`feature-card ${index === 0 ? "active" : ""}`}
                  >
                    <div className="feature-left">
                      <div className="feature-icon">
                        <Icon />
                      </div>
                      <div className="feature-info">
                        <h4>{feature.title}</h4>
                        <span>{feature.subtitle}</span>
                      </div>
                    </div>
                    {index === 0 && <FaArrowRight className="feature-arrow" />}
                  </div>
                );
              })}
            </div>

            <div className="hero-divider"></div>

            <div className="hero-stats">
              <div className="stat">
                <h3>15K+</h3>
                <span>Active Users</span>
              </div>
              <div className="stat">
                <h3>4.9/5</h3>
                <span>User Rating</span>
              </div>
              <div className="stat">
                <h3>99.9%</h3>
                <span>Uptime</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE - LOGIN FORM */}
        <section className="login-side">
          <form className="login-card" onSubmit={handleSubmit}>
            <div className="login-header">
              <h2>Welcome Back</h2>
              <p>Sign in to continue to your dashboard</p>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-box">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-box">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-password">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="login-btn">
              <span>Sign In</span>
              <FaArrowRight />
            </button>

            <div className="divider">
              <span>or continue with</span>
            </div>

            <div className="social-buttons">
              <button type="button" className="social-btn">
                Google
              </button>
              <button type="button" className="social-btn">
                Apple
              </button>
            </div>

            <div className="auth-footer">
              <span>Don't have an account?</span>
              <Link to="/register">Create Account</Link>
            </div>
          </form>
        </section>

      </div>
    </div>
  );
}

export default Login;