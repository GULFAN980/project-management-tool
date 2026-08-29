import { Link, useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
    window.location.reload();
  };

  return (
    <div className="home-page">

      {/* ================= NAVBAR ================= */}
      <nav className="home-navbar">

        <Link to="/" className="brand">
          <div className="brand-icon">T</div>
          <span>TaskFlow</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>

          <a href="#features">Features</a>

          {token && (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/projects">Projects</Link>
            </>
          )}
        </div>

        <div className="nav-actions">

          {!token ? (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>

              <Link to="/register" className="nav-register">
                Get Started
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className="nav-dashboard">
                Dashboard
              </Link>

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}

        </div>

      </nav>


      {/* ================= HERO ================= */}

      <section className="hero-section">

        <div className="hero-content">

          <div className="hero-badge">
            ✦ PROJECT MANAGEMENT MADE SIMPLE
          </div>

          <h1>
            Manage your work.
            <br />

            <span>Get more done.</span>
          </h1>

          <p>
            TaskFlow helps you organize projects, manage tasks,
            track progress, and keep everything in one simple workspace.
          </p>


          <div className="hero-buttons">

            {!token ? (
              <>
                <Link to="/register" className="primary-btn">
                  Start for Free →
                </Link>

                <Link to="/login" className="secondary-btn">
                  Login
                </Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="primary-btn">
                  Open Dashboard →
                </Link>

                <Link to="/projects" className="secondary-btn">
                  View Projects
                </Link>
              </>
            )}

          </div>


          <div className="hero-points">
            <span>✓ Manage projects</span>
            <span>✓ Track tasks</span>
            <span>✓ Secure access</span>
          </div>

        </div>


        {/* ================= DASHBOARD PREVIEW ================= */}

        <div className="hero-preview">

          <div className="preview-window">

            <div className="preview-topbar">

              <div className="preview-logo-area">
                <div className="small-logo">T</div>
                <strong>TaskFlow</strong>
              </div>

              <div className="preview-profile"></div>

            </div>


            <div className="preview-main">

              <div className="preview-sidebar">

                <div className="sidebar-preview-item active">
                  ▣ Dashboard
                </div>

                <div className="sidebar-preview-item">
                  ▤ Projects
                </div>

                <div className="sidebar-preview-item">
                  ✓ Tasks
                </div>

              </div>


              <div className="preview-content">

                <h3>Overview</h3>


                <div className="preview-stats">

                  <div className="preview-stat">
                    <span>Projects</span>
                    <strong>12</strong>
                  </div>

                  <div className="preview-stat">
                    <span>Tasks</span>
                    <strong>28</strong>
                  </div>

                  <div className="preview-stat">
                    <span>Completed</span>
                    <strong>18</strong>
                  </div>

                </div>


                <div className="progress-box">

                  <div className="progress-title">
                    <span>Project Progress</span>
                    <strong>68%</strong>
                  </div>

                  <div className="progress-bar">
                    <div className="progress-fill"></div>
                  </div>

                </div>


                <div className="task-preview-list">

                  <div>
                    <span className="preview-check completed">✓</span>
                    Design Dashboard
                  </div>

                  <div>
                    <span className="preview-check"></span>
                    Build Project API
                  </div>

                  <div>
                    <span className="preview-check"></span>
                    Complete Testing
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= STATS ================= */}

      <section className="stats-section">

        <div className="stat-item">
          <strong>Projects</strong>
          <span>Create and organize your work</span>
        </div>

        <div className="stat-item">
          <strong>Tasks</strong>
          <span>Track every important activity</span>
        </div>

        <div className="stat-item">
          <strong>Progress</strong>
          <span>Monitor your work clearly</span>
        </div>

      </section>


      {/* ================= FEATURES ================= */}

      <section id="features" className="features-section">

        <div className="features-header">

          <span className="section-badge">
            CORE FEATURES
          </span>

          <h2>
            Everything you need.
            <br />
            <span>Nothing you don't.</span>
          </h2>

          <p>
            A focused project management workspace designed
            to keep your work organized and productive.
          </p>

        </div>


        <div className="features-grid">

          <div className="feature-card">

            <div className="feature-number">01</div>

            <h3>Project Management</h3>

            <p>
              Create, organize, update and manage multiple
              projects from one workspace.
            </p>

          </div>


          <div className="feature-card">

            <div className="feature-number">02</div>

            <h3>Task Management</h3>

            <p>
              Create tasks, manage priorities, deadlines
              and track task status easily.
            </p>

          </div>


          <div className="feature-card">

            <div className="feature-number">03</div>

            <h3>Progress Tracking</h3>

            <p>
              Monitor completed tasks and understand
              your project progress clearly.
            </p>

          </div>


          <div className="feature-card">

            <div className="feature-number">04</div>

            <h3>Secure Access</h3>

            <p>
              Authentication and protected routes help
              keep your workspace secure.
            </p>

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}

      <section className="cta-section">

        <div className="cta-content">

          <span>READY TO START?</span>

          <h2>
            Turn your work into progress.
          </h2>

          <p>
            Create your workspace and start managing your projects today.
          </p>


          {!token ? (

            <Link to="/register" className="cta-button">
              Create Free Account →
            </Link>

          ) : (

            <Link to="/dashboard" className="cta-button">
              Open Dashboard →
            </Link>

          )}

        </div>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="home-footer">

        <div>

          <div className="footer-logo">
            <div className="footer-icon">T</div>
            <strong>TaskFlow</strong>
          </div>

          <span>
            Project Management Tool
          </span>

        </div>


        <p>
          Built with React, Node.js, Express & SQLite
        </p>

      </footer>

    </div>
  );
}

export default Home;