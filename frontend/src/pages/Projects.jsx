import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProjects } from "../services/api";

import "./Projects.css";

function Projects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    setMessage("");

    try {
      const data = await getProjects();

      if (data.success) {
        setProjects(data.projects || []);
      } else {
        setMessage(data.message || "Failed to load projects");
      }
    } catch (error) {
      console.error("Load projects error:", error);
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (project) => {
    return project.status || "Active";
  };

  return (
    <div className="projects-page">
      <div className="projects-container">

        {/* Navigation */}
        <div className="projects-navigation">
          <button
            className="nav-link-btn"
            onClick={() => navigate("/")}
          >
            ← Home
          </button>

          <button
            className="nav-link-btn"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard →
          </button>
        </div>

        {/* Header */}
        <div className="projects-header">

          <div className="projects-title">
            <span className="page-label">WORKSPACE</span>

            <h1>My Projects</h1>

            <p>
              Organize your work, track progress, and manage everything
              from one place.
            </p>
          </div>

          <button
            className="new-project-btn"
            onClick={() => navigate("/projects/create")}
          >
            <span>+</span>
            New Project
          </button>

        </div>

        {/* Stats */}
        {!loading && !message && (
          <div className="projects-summary">

            <div className="summary-card">
              <span className="summary-number">
                {projects.length}
              </span>

              <span className="summary-label">
                Total Projects
              </span>
            </div>

            <div className="summary-card">
              <span className="summary-number">
                {
                  projects.filter(
                    (project) =>
                      getStatus(project).toLowerCase() === "active"
                  ).length
                }
              </span>

              <span className="summary-label">
                Active Projects
              </span>
            </div>

            <div className="summary-card">
              <span className="summary-number">
                {
                  projects.filter(
                    (project) =>
                      getStatus(project).toLowerCase() === "completed"
                  ).length
                }
              </span>

              <span className="summary-label">
                Completed
              </span>
            </div>

          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="state-card">
            <div className="loader"></div>
            <h3>Loading your projects...</h3>
            <p>Please wait a moment.</p>
          </div>
        )}

        {/* Error */}
        {!loading && message && (
          <div className="state-card error-state">
            <div className="state-icon">!</div>

            <h3>Something went wrong</h3>

            <p>{message}</p>

            <button
              className="retry-btn"
              onClick={loadProjects}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && projects.length === 0 && !message && (
          <div className="state-card empty-state">

            <div className="empty-icon">📂</div>

            <h2>No projects yet</h2>

            <p>
              Your workspace is empty. Create your first project and
              start organizing your work.
            </p>

            <button
              className="new-project-btn"
              onClick={() => navigate("/projects/create")}
            >
              + Create Your First Project
            </button>

          </div>
        )}

        {/* Projects Grid */}
        {!loading && projects.length > 0 && !message && (
          <div className="projects-grid">

            {projects.map((project) => {

              const status = getStatus(project);

              return (
                <div
                  className="project-item"
                  key={project.id}
                >

                  <div className="project-card-header">

                    <div className="project-icon">
                      📁
                    </div>

                    <span
                      className={`project-status ${status
                        .toLowerCase()
                        .replace(/\s/g, "-")}`}
                    >
                      {status}
                    </span>

                  </div>

                  <h3>{project.name}</h3>

                  <p className="project-description">
                    {project.description ||
                      "No description has been added for this project yet."}
                  </p>

                  <div className="project-meta">
                    <span>
                      Created{" "}
                      {project.created_at
                        ? new Date(
                            project.created_at
                          ).toLocaleDateString()
                        : "Recently"}
                    </span>
                  </div>

                  <div className="project-footer">

                    <button
                      className="view-project-btn"
                      onClick={() =>
                        navigate(`/projects/${project.id}`)
                      }
                    >
                      Open Project →
                    </button>

                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>
    </div>
  );
}

export default Projects;