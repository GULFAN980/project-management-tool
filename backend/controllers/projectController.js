const db = require("../config/database");

// ==========================================
// CREATE PROJECT
// ==========================================

const createProject = (req, res) => {
  const { name, description } = req.body;
  const userId = req.user.id;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Project name is required"
    });
  }

  db.run(
    `
    INSERT INTO projects (name, description, created_by)
    VALUES (?, ?, ?)
    `,
    [
      name.trim(),
      description || "",
      userId
    ],
    function (err) {
      if (err) {
        console.error("Create project error:", err.message);

        return res.status(500).json({
          success: false,
          message: "Failed to create project"
        });
      }

      return res.status(201).json({
        success: true,
        message: "Project created successfully",
        project: {
          id: this.lastID,
          name: name.trim(),
          description: description || "",
          created_by: userId,
          status: "Active"
        }
      });
    }
  );
};


// ==========================================
// GET PROJECTS
// ==========================================

const getProjects = (req, res) => {
  const userId = req.user.id;

  db.all(
    `
    SELECT DISTINCT projects.*
    FROM projects

    LEFT JOIN project_members
    ON projects.id = project_members.project_id

    WHERE projects.created_by = ?
    OR project_members.user_id = ?

    ORDER BY projects.created_at DESC
    `,
    [userId, userId],
    (err, projects) => {
      if (err) {
        console.error("Get projects error:", err.message);

        return res.status(500).json({
          success: false,
          message: "Failed to fetch projects"
        });
      }

      return res.status(200).json({
        success: true,
        projects
      });
    }
  );
};


// ==========================================
// GET SINGLE PROJECT
// ==========================================

const getProjectById = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  db.get(
    `
    SELECT DISTINCT projects.*
    FROM projects

    LEFT JOIN project_members
    ON projects.id = project_members.project_id

    WHERE projects.id = ?
    AND (
      projects.created_by = ?
      OR project_members.user_id = ?
    )
    `,
    [
      projectId,
      userId,
      userId
    ],
    (err, project) => {
      if (err) {
        console.error("Get project error:", err.message);

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found or access denied"
        });
      }

      return res.status(200).json({
        success: true,
        project
      });
    }
  );
};


// ==========================================
// UPDATE PROJECT
// ==========================================

const updateProject = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  const {
    name,
    description,
    status
  } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Project name is required"
    });
  }

  db.run(
    `
    UPDATE projects
    SET
      name = ?,
      description = ?,
      status = ?
    WHERE id = ?
    AND created_by = ?
    `,
    [
      name.trim(),
      description || "",
      status || "Active",
      projectId,
      userId
    ],
    function (err) {
      if (err) {
        console.error("Update project error:", err.message);

        return res.status(500).json({
          success: false,
          message: "Failed to update project"
        });
      }

      if (this.changes === 0) {
        return res.status(403).json({
          success: false,
          message:
            "Only the project owner can update this project"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Project updated successfully"
      });
    }
  );
};


// ==========================================
// DELETE PROJECT
// ==========================================

const deleteProject = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  // First verify ownership
  db.get(
    `
    SELECT id
    FROM projects
    WHERE id = ?
    AND created_by = ?
    `,
    [projectId, userId],
    (projectErr, project) => {
      if (projectErr) {
        console.error(
          "Project check error:",
          projectErr.message
        );

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (!project) {
        return res.status(403).json({
          success: false,
          message:
            "Only the project owner can delete this project"
        });
      }

      db.serialize(() => {
        db.run(
          `
          DELETE FROM project_members
          WHERE project_id = ?
          `,
          [projectId]
        );

        db.run(
          `
          DELETE FROM tasks
          WHERE project_id = ?
          `,
          [projectId]
        );

        db.run(
          `
          DELETE FROM projects
          WHERE id = ?
          `,
          [projectId],
          function (err) {
            if (err) {
              console.error(
                "Delete project error:",
                err.message
              );

              return res.status(500).json({
                success: false,
                message: "Failed to delete project"
              });
            }

            return res.status(200).json({
              success: true,
              message:
                "Project deleted successfully"
            });
          }
        );
      });
    }
  );
};


// ==========================================
// GET PROJECT MEMBERS
// ==========================================

const getProjectMembers = (req, res) => {
  const projectId = req.params.id;

  db.all(
    `
    SELECT
      users.id,
      users.name,
      users.email,
      project_members.role

    FROM project_members

    INNER JOIN users
    ON project_members.user_id = users.id

    WHERE project_members.project_id = ?

    ORDER BY users.name ASC
    `,
    [projectId],
    (err, members) => {
      if (err) {
        console.error(
          "Get members error:",
          err.message
        );

        return res.status(500).json({
          success: false,
          message:
            "Failed to fetch project members"
        });
      }

      return res.status(200).json({
        success: true,
        members
      });
    }
  );
};


// ==========================================
// ADD PROJECT MEMBER
// ==========================================

const addProjectMember = (req, res) => {
  const projectId = req.params.id;
  const currentUserId = req.user.id;

  console.log("ADD MEMBER REQUEST BODY:", req.body);

  // Get email and role safely
  let { email, role } = req.body || {};

  // If frontend accidentally sends an object
  if (typeof email === "object" && email !== null) {
    email = email.email;
  }

  // Validate email
  if (typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "Valid member email is required"
    });
  }

  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail) {
    return res.status(400).json({
      success: false,
      message: "Member email is required"
    });
  }

  // Verify that current user owns this project
  db.get(
    `
    SELECT id
    FROM projects
    WHERE id = ?
    AND created_by = ?
    `,
    [projectId, currentUserId],
    (projectError, project) => {
      if (projectError) {
        console.error(
          "Project verification error:",
          projectError.message
        );

        return res.status(500).json({
          success: false,
          message: "Failed to verify project"
        });
      }

      if (!project) {
        return res.status(403).json({
          success: false,
          message:
            "You are not authorized to add members to this project"
        });
      }

      // Find registered user
      db.get(
        `
        SELECT id, name, email
        FROM users
        WHERE LOWER(email) = ?
        `,
        [cleanEmail],
        (userError, user) => {
          if (userError) {
            console.error(
              "Find user error:",
              userError.message
            );

            return res.status(500).json({
              success: false,
              message:
                "Database error while finding user"
            });
          }

          if (!user) {
            return res.status(404).json({
              success: false,
              message:
                "No registered user found with this email"
            });
          }

          // Owner cannot add himself again
          if (user.id === currentUserId) {
            return res.status(400).json({
              success: false,
              message:
                "Project owner is already part of this project"
            });
          }

          // Check existing member
          db.get(
            `
            SELECT id
            FROM project_members
            WHERE project_id = ?
            AND user_id = ?
            `,
            [projectId, user.id],
            (memberCheckError, existingMember) => {
              if (memberCheckError) {
                console.error(
                  "Member check error:",
                  memberCheckError.message
                );

                return res.status(500).json({
                  success: false,
                  message:
                    "Failed to check existing project member"
                });
              }

              if (existingMember) {
                return res.status(400).json({
                  success: false,
                  message:
                    "This user is already a project member"
                });
              }

              // Add member
              db.run(
                `
                INSERT INTO project_members
                (project_id, user_id, role)
                VALUES (?, ?, ?)
                `,
                [
                  projectId,
                  user.id,
                  role || "member"
                ],
                function (insertError) {
                  if (insertError) {
                    console.error(
                      "Add member error:",
                      insertError.message
                    );

                    return res.status(500).json({
                      success: false,
                      message:
                        "Failed to add project member"
                    });
                  }

                  return res.status(201).json({
                    success: true,
                    message:
                      "Member added successfully",
                    member: {
                      id: user.id,
                      name: user.name,
                      email: user.email,
                      role: role || "member"
                    }
                  });
                }
              );
            }
          );
        }
      );
    }
  );
};


// ==========================================
// REMOVE PROJECT MEMBER
// ==========================================

const removeProjectMember = (req, res) => {
  const projectId = req.params.id;
  const memberId = req.params.memberId;
  const currentUserId = req.user.id;

  // Verify project ownership
  db.get(
    `
    SELECT id
    FROM projects
    WHERE id = ?
    AND created_by = ?
    `,
    [
      projectId,
      currentUserId
    ],
    (projectErr, project) => {
      if (projectErr) {
        console.error(
          "Project check error:",
          projectErr.message
        );

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (!project) {
        return res.status(403).json({
          success: false,
          message:
            "Only the project owner can remove members"
        });
      }

      db.run(
        `
        DELETE FROM project_members
        WHERE project_id = ?
        AND user_id = ?
        `,
        [
          projectId,
          memberId
        ],
        function (err) {
          if (err) {
            console.error(
              "Remove member error:",
              err.message
            );

            return res.status(500).json({
              success: false,
              message:
                "Failed to remove project member"
            });
          }

          if (this.changes === 0) {
            return res.status(404).json({
              success: false,
              message:
                "Project member not found"
            });
          }

          return res.status(200).json({
            success: true,
            message:
              "Member removed successfully"
          });
        }
      );
    }
  );
};


// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMember,
  removeProjectMember
};