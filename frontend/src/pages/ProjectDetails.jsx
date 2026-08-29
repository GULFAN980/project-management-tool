import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember,
  getProjectMembers,
  removeProjectMember
} from "../services/api";

import "./ProjectDetails.css";

function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "Active"
  });

  // ==============================
  // PROJECT MEMBERS
  // ==============================

  const [members, setMembers] = useState([]);
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("member");
  const [memberLoading, setMemberLoading] = useState(false);

  // ==============================
  // LOAD PROJECT
  // ==============================

  const loadProject = async () => {
    setLoading(true);

    try {
      const data = await getProjectById(id);

      if (data.success) {
        setProject(data.project);

        setFormData({
          name: data.project.name || "",
          description: data.project.description || "",
          status: data.project.status || "Active"
        });

        setMessage("");
      } else {
        setProject(null);
        setMessage(data.message || "Failed to load project");
      }
    } catch (error) {
      console.error("Load project error:", error);
      setProject(null);
      setMessage("Unable to load project");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // LOAD MEMBERS
  // ==============================

  const loadMembers = async () => {
    try {
      const data = await getProjectMembers(id);

      if (data.success) {
        setMembers(
          Array.isArray(data.members)
            ? data.members
            : []
        );
      } else {
        setMembers([]);
      }
    } catch (error) {
      console.error("Load members error:", error);
      setMembers([]);
    }
  };

  // ==============================
  // INITIAL LOAD
  // ==============================

  useEffect(() => {
    loadProject();
    loadMembers();
  }, [id]);

  // ==============================
  // HANDLE PROJECT INPUT
  // ==============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // ==============================
  // UPDATE PROJECT
  // ==============================

  const handleUpdate = async (e) => {
    e.preventDefault();

    setMessage("");
    setSuccessMessage("");

    if (!formData.name.trim()) {
      setMessage("Project name is required");
      return;
    }

    try {
      const data = await updateProject(id, {
        name: formData.name.trim(),
        description: formData.description,
        status: formData.status
      });

      if (data.success) {
        setSuccessMessage(
          data.message || "Project updated successfully"
        );

        setIsEditing(false);

        await loadProject();
      } else {
        setMessage(
          data.message || "Failed to update project"
        );
      }
    } catch (error) {
      console.error("Update project error:", error);
      setMessage("Failed to update project");
    }
  };

  // ==============================
  // DELETE PROJECT
  // ==============================

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) {
      return;
    }

    setMessage("");
    setSuccessMessage("");

    try {
      const data = await deleteProject(id);

      if (data.success) {
        navigate("/projects");
      } else {
        setMessage(
          data.message || "Failed to delete project"
        );
      }
    } catch (error) {
      console.error("Delete project error:", error);
      setMessage("Failed to delete project");
    }
  };

  // ==============================
  // ADD MEMBER
  // ==============================

  const handleAddMember = async (e) => {
    e.preventDefault();

    setMessage("");
    setSuccessMessage("");

    const cleanEmail = String(memberEmail || "")
      .trim()
      .toLowerCase();

    const cleanRole =
      memberRole === "manager"
        ? "manager"
        : "member";

    if (!cleanEmail) {
      setMessage("Please enter a member email");
      return;
    }

    if (!cleanEmail.includes("@")) {
      setMessage("Please enter a valid email address");
      return;
    }

    setMemberLoading(true);

    try {
      const data = await addProjectMember(
        id,
        cleanEmail,
        cleanRole
      );

      console.log("Add member response:", data);

      if (data.success) {
        setSuccessMessage(
          data.message || "Member added successfully"
        );

        setMemberEmail("");
        setMemberRole("member");

        await loadMembers();
      } else {
        setMessage(
          data.message || "Unable to add member"
        );
      }
    } catch (error) {
      console.error("Add member error:", error);

      setMessage(
        "Unable to add member. Please check the backend server."
      );
    } finally {
      setMemberLoading(false);
    }
  };

  // ==============================
  // REMOVE MEMBER
  // ==============================

  const handleRemoveMember = async (userId) => {
    const confirmRemove = window.confirm(
      "Remove this member from the project?"
    );

    if (!confirmRemove) {
      return;
    }

    setMessage("");
    setSuccessMessage("");

    try {
      const data = await removeProjectMember(
        id,
        userId
      );

      if (data.success) {
        setSuccessMessage(
          data.message || "Member removed successfully"
        );

        await loadMembers();
      } else {
        setMessage(
          data.message || "Failed to remove member"
        );
      }
    } catch (error) {
      console.error("Remove member error:", error);
      setMessage("Failed to remove member");
    }
  };

  // ==============================
  // LOADING
  // ==============================

  if (loading) {
    return (
      <div className="project-details-page">
        <div className="details-container">
          <div className="details-card">
            <p>Loading project...</p>
          </div>
        </div>
      </div>
    );
  }

  // ==============================
  // PROJECT NOT FOUND
  // ==============================

  if (!project) {
    return (
      <div className="project-details-page">
        <div className="details-container">
          <div className="details-card">
            <h2>Project not found</h2>

            {message && (
              <div className="details-message">
                {message}
              </div>
            )}

            <button
              className="cancel-btn"
              onClick={() => navigate("/projects")}
            >
              Back to Projects
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <div className="project-details-page">
      <div className="details-container">

        {/* ERROR MESSAGE */}

        {message && (
          <div className="details-message">
            {message}
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div
            className="details-message"
            style={{
              background: "#dcfce7",
              color: "#166534"
            }}
          >
            {successMessage}
          </div>
        )}

        {/* =========================
            PROJECT DETAILS
        ========================== */}

        <div className="details-card">

          <div className="details-header">

            <div>
              <h1>
                {isEditing
                  ? "Edit Project"
                  : project.name}
              </h1>
            </div>

            <div className="action-buttons">

              {!isEditing ? (
                <>
                  <button
                    className="edit-btn"
                    onClick={() => {
                      setIsEditing(true);
                      setMessage("");
                      setSuccessMessage("");
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={handleDelete}
                  >
                    Delete
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="submit"
                    form="project-edit-form"
                    className="save-btn"
                  >
                    Save
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setIsEditing(false);

                      setFormData({
                        name: project.name || "",
                        description:
                          project.description || "",
                        status:
                          project.status || "Active"
                      });
                    }}
                  >
                    Cancel
                  </button>
                </>
              )}

            </div>
          </div>

          <hr />

          {/* EDIT MODE */}

          {isEditing ? (
            <form
              id="project-edit-form"
              onSubmit={handleUpdate}
            >

              <div className="form-group">
                <label>Project Name</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                />
              </div>

              <div className="form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">
                    Active
                  </option>

                  <option value="Completed">
                    Completed
                  </option>

                  <option value="On Hold">
                    On Hold
                  </option>
                </select>
              </div>

            </form>
          ) : (
            <>
              <h3>Project Description</h3>

              <p>
                {project.description ||
                  "No description available for this project."}
              </p>

              <h3>Status</h3>

              <p>
                {project.status || "Active"}
              </p>

              <p className="created-date">
                Created:{" "}
                {project.created_at
                  ? new Date(
                      project.created_at
                    ).toLocaleString()
                  : "Not available"}
              </p>
            </>
          )}

          {/* TASK BOARD */}

          <div className="project-task-section">
            <h2>Task Management</h2>

            <p>
              Create, assign and manage tasks
              using the Kanban Task Board.
            </p>

            <button
              className="open-task-board-btn"
              onClick={() =>
                navigate(`/projects/${id}/tasks`)
              }
            >
              Open Task Board →
            </button>
          </div>

        </div>

        {/* =========================
            PROJECT MEMBERS
        ========================== */}

        <div
          className="details-card"
          style={{ marginTop: "25px" }}
        >

          <h2>Project Members</h2>

          <p>
            Add registered users to collaborate
            on this project.
          </p>

          <hr />

          {/* ADD MEMBER FORM */}

          <form onSubmit={handleAddMember}>

            <div className="form-group">

              <label>
                Member Email
              </label>

              <input
                type="email"
                value={memberEmail}
                onChange={(e) =>
                  setMemberEmail(e.target.value)
                }
                placeholder="Enter registered user email"
                required
              />

            </div>

            <div className="form-group">

              <label>
                Role
              </label>

              <select
                value={memberRole}
                onChange={(e) =>
                  setMemberRole(e.target.value)
                }
              >
                <option value="member">
                  Member
                </option>

                <option value="manager">
                  Manager
                </option>
              </select>

            </div>

            <button
              type="submit"
              className="save-btn"
              disabled={memberLoading}
            >
              {memberLoading
                ? "Adding..."
                : "Add Member"}
            </button>

          </form>

          <hr />

          {/* MEMBER LIST */}

          <h3>
            Team Members ({members.length})
          </h3>

          {members.length === 0 ? (
            <p>
              No members added yet.
            </p>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                marginTop: "20px"
              }}
            >
              {members.map((member) => (
                <div
                  key={member.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    border: "1px solid #e5e7eb",
                    borderRadius: "10px",
                    padding: "14px"
                  }}
                >

                  <div>
                    <strong>
                      {member.name ||
                        "Unnamed User"}
                    </strong>

                    <p
                      style={{
                        margin: "5px 0 0"
                      }}
                    >
                      {member.email}
                    </p>

                    <small>
                      Role:{" "}
                      {member.role || "member"}
                    </small>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleRemoveMember(member.id)
                    }
                  >
                    Remove
                  </button>

                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default ProjectDetails;