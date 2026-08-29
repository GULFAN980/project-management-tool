import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getDashboardStats,
  getProjects
} from "../services/api";

import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    todo: 0,
    inProgress: 0,
    completed: 0
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const userName =
    localStorage.getItem("userName") ||
    localStorage.getItem("name") ||
    "User";

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setMessage("");

    try {
      const [statsData, projectsData] = await Promise.all([
        getDashboardStats(),
        getProjects()
      ]);

      if (statsData.success) {
        setStats(statsData.stats);
      } else {
        setMessage(
          statsData.message ||
          "Failed to load dashboard statistics"
        );
      }

      if (projectsData.success) {
        setProjects(projectsData.projects);
      }
    } catch (error) {
      console.error("Dashboard error:", error);

      setMessage(
        "Something went wrong while loading the dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("name");
    localStorage.removeItem("user");

    navigate("/");
  };

  const getProjectStatus = (project) => {
    return project.status || "Active";
  };

  const progressPercentage =
    stats.totalTasks > 0
      ? Math.round(
          (stats.completed / stats.totalTasks) * 100
        )
      : 0;

  return (
    <div className="dashboard-page">

      {/* NAVBAR */}
      <nav className="dashboard-navbar">

        <div
          className="dashboard-logo"
          onClick={() => navigate("/")}
        >
          <div className="logo-icon">T</div>

          <span>TaskFlow</span>
        </div>

        <div className="dashboard-nav-links">
          <button onClick={() => navigate("/")}>
            Home
          </button>

          <button
            onClick={() => navigate("/projects")}
          >
            Projects
          </button>

          <button
            className="nav-dashboard-active"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
        </div>

        <div className="dashboard-nav-actions">

          <div className="user-info">
            <div className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <span>{userName}</span>
          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </nav>


      {/* MAIN CONTENT */}
      <main className="dashboard-container">

        {/* HEADER */}
        <div className="dashboard-header">

          <div>
            <p className="dashboard-welcome">
              Welcome back, {userName} 👋
            </p>

            <h1>
              Manage your work in one place.
            </h1>

            <p className="dashboard-subtitle">
              Track projects, manage tasks and monitor your
              progress from your personal workspace.
            </p>
          </div>

          <div className="dashboard-header-actions">

            <button
              className="home-btn"
              onClick={() => navigate("/")}
            >
              ← Back to Home
            </button>

            <button
              className="create-project-btn"
              onClick={() =>
                navigate("/projects/create")
              }
            >
              + Create Project
            </button>

          </div>

        </div>


        {/* ERROR MESSAGE */}
        {message && (
          <div className="dashboard-message">
            {message}
          </div>
        )}


        {/* LOADING */}
        {loading ? (

          <div className="dashboard-loading">
            <div className="loader"></div>

            <p>Loading your workspace...</p>
          </div>

        ) : (

          <>

            {/* STATISTICS */}
            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon project-icon">
                  📁
                </div>

                <div>
                  <p>Total Projects</p>

                  <h2>
                    {stats.totalProjects}
                  </h2>

                  <span>
                    Projects in your workspace
                  </span>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon task-icon">
                  ✓
                </div>

                <div>
                  <p>Total Tasks</p>

                  <h2>
                    {stats.totalTasks}
                  </h2>

                  <span>
                    Tasks across all projects
                  </span>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon todo-icon">
                  ⏳
                </div>

                <div>
                  <p>To Do</p>

                  <h2>
                    {stats.todo}
                  </h2>

                  <span>
                    Tasks waiting to start
                  </span>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon progress-icon">
                  🚀
                </div>

                <div>
                  <p>In Progress</p>

                  <h2>
                    {stats.inProgress}
                  </h2>

                  <span>
                    Currently being worked on
                  </span>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon completed-icon">
                  ✓
                </div>

                <div>
                  <p>Completed</p>

                  <h2>
                    {stats.completed}
                  </h2>

                  <span>
                    Successfully completed
                  </span>
                </div>
              </div>

            </section>


            {/* PROGRESS SECTION */}
            <section className="dashboard-section">

              <div className="section-heading">

                <div>
                  <p className="section-label">
                    PERFORMANCE
                  </p>

                  <h2>
                    Task Progress
                  </h2>

                  <p>
                    Track how much work has been completed.
                  </p>
                </div>

                <div className="progress-percentage">
                  {progressPercentage}%
                </div>

              </div>


              <div className="progress-card">

                <div className="progress-info">

                  <div>
                    <strong>
                      Completed Tasks
                    </strong>

                    <span>
                      {stats.completed} of{" "}
                      {stats.totalTasks} tasks completed
                    </span>
                  </div>

                  <strong className="progress-number">
                    {progressPercentage}%
                  </strong>

                </div>


                <div className="progress-bar">

                  <div
                    className="progress-fill"
                    style={{
                      width: `${progressPercentage}%`
                    }}
                  />

                </div>

              </div>

            </section>


            {/* RECENT PROJECTS */}
            <section className="dashboard-section">

              <div className="section-heading">

                <div>
                  <p className="section-label">
                    WORKSPACE
                  </p>

                  <h2>
                    Recent Projects
                  </h2>

                  <p>
                    Continue working on your latest projects.
                  </p>
                </div>


                <button
                  className="view-all-btn"
                  onClick={() =>
                    navigate("/projects")
                  }
                >
                  View All Projects →
                </button>

              </div>


              {projects.length === 0 ? (

                <div className="empty-dashboard">

                  <div className="empty-icon">
                    📂
                  </div>

                  <h3>
                    No projects yet
                  </h3>

                  <p>
                    Your workspace is empty. Create your
                    first project and start organizing
                    your work.
                  </p>

                  <button
                    className="empty-create-btn"
                    onClick={() =>
                      navigate("/projects/create")
                    }
                  >
                    + Create Your First Project
                  </button>

                </div>

              ) : (

                <div className="recent-projects-grid">

                  {projects
                    .slice(0, 6)
                    .map((project) => (

                      <div
                        className="recent-project-card"
                        key={project.id}
                        onClick={() =>
                          navigate(
                            `/projects/${project.id}`
                          )
                        }
                      >

                        <div className="project-card-top">

                          <div className="project-folder">
                            📁
                          </div>

                          <span className="project-status">
                            {getProjectStatus(project)}
                          </span>

                        </div>


                        <h3>
                          {project.name || project.title}
                        </h3>


                        <p>
                          {project.description ||
                            "No description provided for this project."}
                        </p>


                        <div className="project-card-footer">

                          <span>
                            Created{" "}

                            {project.created_at
                              ? new Date(
                                  project.created_at
                                ).toLocaleDateString()
                              : "Recently"}
                          </span>

                          <strong>
                            Open →
                          </strong>

                        </div>

                      </div>

                    ))}

                </div>

              )}

            </section>

          </>

        )}

      </main>

    </div>
  );
}

export default Dashboard;