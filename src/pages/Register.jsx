import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaChartLine,
  FaCheckCircle,
  FaSpinner,
} from "react-icons/fa";
import api from "../services/api";
import "../styles/login.css";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: "",
      });
    }
  };

  const handleBlur = (e) => {
    setTouched({
      ...touched,
      [e.target.name]: true,
    });
    validateField(e.target.name, form[e.target.name]);
  };

  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "name":
        if (!value || value.trim().length < 2) {
          error = "Name must be at least 2 characters";
        }
        break;
      case "email":
        if (!value) {
          error = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = "Please enter a valid email address";
        }
        break;
      case "password":
        if (!value) {
          error = "Password is required";
        } else if (value.length < 6) {
          error = "Password must be at least 6 characters";
        }
        break;
      case "confirmPassword":
        if (!value) {
          error = "Please confirm your password";
        } else if (value !== form.password) {
          error = "Passwords do not match";
        }
        break;
      default:
        break;
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(form).forEach((key) => {
      const error = validateField(key, form[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Focus the first field with error
      const firstError = document.querySelector(".input-error");
      if (firstError) firstError.focus();
      return;
    }

    setIsLoading(true);

    try {
      await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      
      // Show success state briefly
      setIsLoading(false);
      
      // Redirect to login with success message
      navigate("/", { state: { registered: true } });
    } catch (err) {
      setIsLoading(false);
      const message = err.response?.data?.message || "Registration Failed";
      
      if (message.includes("email")) {
        setErrors({ email: "This email is already registered" });
      } else {
        alert(message);
      }
    }
  };

  const getPasswordStrength = (password) => {
    if (!password) return { score: 0, label: "", color: "" };
    
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    const strengths = [
      { label: "Very Weak", color: "#ef4444" },
      { label: "Weak", color: "#f59e0b" },
      { label: "Fair", color: "#f59e0b" },
      { label: "Good", color: "#22c55e" },
      { label: "Strong", color: "#22c55e" },
      { label: "Very Strong", color: "#22c55e" },
    ];
    
    const index = Math.min(Math.floor(score / 2), strengths.length - 1);
    return { score, ...strengths[index] };
  };

  const passwordStrength = getPasswordStrength(form.password);

  return (
    <div className="login-page register-page">
      <div className="login-wrapper register-wrapper">

        {/* ===========================
            LEFT HERO
        ============================ */}

        <section className="hero-panel register-hero">
          <div className="hero-logo">
            <div className="logo-box">
              <FaChartLine />
            </div>
            <span>Smart Finance Planner</span>
          </div>

          <div className="hero-content">
            <h1>
              Start Your
              <span>Financial Journey</span>
            </h1>

            <p>
              Join thousands of users who are taking control of their finances
              with intelligent tracking, smart budgeting, and powerful insights.
            </p>

            <div className="feature-list register-features">
              <div className="feature-card active">
                <div className="feature-left">
                  <div className="feature-icon">📊</div>
                  <div className="feature-info">
                    <h4>Smart Analytics</h4>
                    <span>Understand your spending patterns</span>
                  </div>
                </div>
                <FaCheckCircle className="feature-arrow" style={{ color: '#22c55e' }} />
              </div>

              <div className="feature-card">
                <div className="feature-left">
                  <div className="feature-icon">💰</div>
                  <div className="feature-info">
                    <h4>Expense Tracking</h4>
                    <span>Track every expense effortlessly</span>
                  </div>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-left">
                  <div className="feature-icon">🎯</div>
                  <div className="feature-info">
                    <h4>Budget Planning</h4>
                    <span>Reach your financial goals faster</span>
                  </div>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-left">
                  <div className="feature-icon">📈</div>
                  <div className="feature-info">
                    <h4>Financial Reports</h4>
                    <span>Powerful insights & visual reports</span>
                  </div>
                </div>
              </div>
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

        {/* ===========================
            RIGHT SIDE - REGISTER FORM
        ============================ */}

        <section className="login-side register-side">
          <form className="login-card register-card" onSubmit={handleSubmit} autoComplete="off">
            <div className="login-header">
              <h2>Create Account ✨</h2>
              <p>Join Smart Finance Planner and start managing your finances today.</p>
            </div>

            {/* Name Field */}
            <div className="form-group">
              <label>Full Name</label>
              <div className={`input-box ${touched.name && errors.name ? "input-error" : ""}`}>
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  autoComplete="off"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                {touched.name && !errors.name && form.name && (
                  <FaCheckCircle className="input-valid" />
                )}
              </div>
              {touched.name && errors.name && (
                <span className="error-message">{errors.name}</span>
              )}
            </div>

            {/* Email Field */}
            <div className="form-group">
              <label>Email Address</label>
              <div className={`input-box ${touched.email && errors.email ? "input-error" : ""}`}>
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  autoComplete="off"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                {touched.email && !errors.email && form.email && (
                  <FaCheckCircle className="input-valid" />
                )}
              </div>
              {touched.email && errors.email && (
                <span className="error-message">{errors.email}</span>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label>Password</label>
              <div className={`input-box ${touched.password && errors.password ? "input-error" : ""}`}>
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  autoComplete="new-password"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
                {touched.password && !errors.password && form.password && (
                  <FaCheckCircle className="input-valid" />
                )}
              </div>
              {touched.password && errors.password && (
                <span className="error-message">{errors.password}</span>
              )}

              {/* Password Strength Bar */}
              {form.password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div 
                      className="strength-fill" 
                      style={{ 
                        width: `${(passwordStrength.score / 6) * 100}%`,
                        background: passwordStrength.color,
                      }}
                    />
                  </div>
                  <span style={{ color: passwordStrength.color }}>
                    {passwordStrength.label}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="form-group">
              <label>Confirm Password</label>
              <div className={`input-box ${touched.confirmPassword && errors.confirmPassword ? "input-error" : ""}`}>
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  autoComplete="new-password"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                {touched.confirmPassword && !errors.confirmPassword && form.confirmPassword && (
                  <FaCheckCircle className="input-valid" />
                )}
              </div>
              {touched.confirmPassword && errors.confirmPassword && (
                <span className="error-message">{errors.confirmPassword}</span>
              )}
            </div>

            <button className="login-btn" type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <FaSpinner className="spinner" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <FaArrowRight />
                </>
              )}
            </button>

            <div className="auth-footer">
              Already have an account?
              <Link to="/">Sign In</Link>
            </div>
          </form>
        </section>

      </div>
    </div>
  );
}

export default Register;