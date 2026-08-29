import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser(formData);

      if (data.success) {
        setMessage("Account created successfully! Redirecting to login...");

        setTimeout(() => {
          navigate("/login");
        }, 1200);
      } else {
        setMessage(data.message || "Registration failed.");
      }
    } catch (error) {
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-wrapper">

        <Link to="/" className="register-home-link">
          ← Back to Home
        </Link>

        <div className="register-card">

          <div className="register-brand">
            <div className="brand-icon">✓</div>

            <div>
              <h2>TaskFlow</h2>
              <p>Create your workspace</p>
            </div>
          </div>

          <div className="register-heading">
            <h1>Create Account</h1>

            <p>
              Start organizing your projects and tasks in one place.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">

            <div className="form-group">
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label>Password</label>

              <input
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              className="register-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>

          </form>

          {message && (
            <div className="register-message">
              {message}
            </div>
          )}

          <div className="register-divider">
            <span>Already have an account?</span>
          </div>

          <Link to="/login" className="login-link-btn">
            Sign In
          </Link>

        </div>

        <p className="register-footer">
          Project management made simple with TaskFlow.
        </p>

      </div>
    </div>
  );
}

export default Register;