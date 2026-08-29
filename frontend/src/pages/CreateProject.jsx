import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProject } from "../services/api";
import "./CreateProject.css";

function CreateProject() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: ""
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

    if (!formData.name.trim()) {
      setMessage("Project name is required.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const data = await createProject({
        name: formData.name.trim(),
        description: formData.description.trim()
      });

      if (data.success) {
        navigate("/projects");
      } else {
        setMessage(data.message || "Failed to create project.");
      }
    } catch (error) {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-project-page">
      <div className="create-project-container">

        <button
          className="back-projects-btn"
          onClick={() => navigate("/projects")}
        >
          ← Back to Projects
        </button>

        <div className="create-project-card">

          <div className="create-project-heading">
            <div className="create-icon">+</div>

            <div>
              <h1>Create New Project</h1>
              <p>
                Set up a new project and start organizing your work.
              </p>
            </div>
          </div>

          {message && (
            <div className="create-project-message">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="create-form-group">
              <label htmlFor="name">
                Project Name <span>*</span>
              </label>

              <input
                id="name"
                type="text"
                name="name"
                placeholder="e.g. E-Commerce Website"
                value={formData.name}
                onChange={handleChange}
                maxLength="100"
              />

              <small>
                Choose a clear and descriptive name for your project.
              </small>
            </div>

            <div className="create-form-group">
              <label htmlFor="description">
                Project Description
              </label>

              <textarea
                id="description"
                name="description"
                placeholder="Describe the purpose and goals of this project..."
                value={formData.description}
                onChange={handleChange}
                rows="6"
                maxLength="500"
              />

              <small>
                {formData.description.length}/500 characters
              </small>
            </div>

            <div className="create-form-actions">

              <button
                type="button"
                className="cancel-create-btn"
                onClick={() => navigate("/projects")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="submit-create-btn"
                disabled={loading}
              >
                {loading ? "Creating..." : "+ Create Project"}
              </button>

            </div>

          </form>

        </div>

      </div>
    </div>
  );
}

export default CreateProject;