const db = require("../config/database");

/*
========================================
GET PROJECT MEMBERS
========================================
*/

const getProjectMembers = (req, res) => {
  const projectId = req.params.projectId;
  const userId = req.user.id;

  const projectQuery = `
    SELECT id
    FROM projects
    WHERE id = ? AND created_by = ?
  `;

  db.get(
    projectQuery,
    [projectId, userId],
    (projectError, project) => {
      if (projectError) {
        console.error(
          "Project validation error:",
          projectError.message
        );

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "You do not have access to this project"
        });
      }

      const membersQuery = `
        SELECT
          users.id,
          users.name,
          users.email,
          project_members.role
        FROM project_members
        JOIN users
          ON users.id = project_members.user_id
        WHERE project_members.project_id = ?
        ORDER BY project_members.id DESC
      `;

      db.all(
        membersQuery,
        [projectId],
        (error, members) => {
          if (error) {
            console.error(
              "Get members error:",
              error.message
            );

            return res.status(500).json({
              success: false,
              message: "Failed to fetch project members"
            });
          }

          return res.status(200).json({
            success: true,
            members
          });
        }
      );
    }
  );
};


/*
========================================
ADD PROJECT MEMBER
========================================
*/

const addProjectMember = (req, res) => {
  const projectId = req.params.projectId;
  const ownerId = req.user.id;

  const { email, role } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: "Member email is required"
    });
  }

  const projectQuery = `
    SELECT id
    FROM projects
    WHERE id = ? AND created_by = ?
  `;

  db.get(
    projectQuery,
    [projectId, ownerId],
    (projectError, project) => {
      if (projectError) {
        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "Only the project owner can add members"
        });
      }

      const userQuery = `
        SELECT id, name, email
        FROM users
        WHERE email = ?
      `;

      db.get(
        userQuery,
        [email.trim()],
        (userError, user) => {
          if (userError) {
            return res.status(500).json({
              success: false,
              message: "Database error"
            });
          }

          if (!user) {
            return res.status(404).json({
              success: false,
              message:
                "No registered user found with this email"
            });
          }

          const addMemberQuery = `
            INSERT INTO project_members
            (project_id, user_id, role)
            VALUES (?, ?, ?)
          `;

          db.run(
            addMemberQuery,
            [
              projectId,
              user.id,
              role || "member"
            ],
            function (error) {
              if (error) {
                if (
                  error.message.includes(
                    "UNIQUE constraint failed"
                  )
                ) {
                  return res.status(400).json({
                    success: false,
                    message:
                      "This user is already a project member"
                  });
                }

                console.error(
                  "Add member error:",
                  error.message
                );

                return res.status(500).json({
                  success: false,
                  message: "Failed to add member"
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
};


/*
========================================
REMOVE PROJECT MEMBER
========================================
*/

const removeProjectMember = (req, res) => {
  const projectId = req.params.projectId;
  const memberId = req.params.memberId;
  const ownerId = req.user.id;

  const projectQuery = `
    SELECT id
    FROM projects
    WHERE id = ? AND created_by = ?
  `;

  db.get(
    projectQuery,
    [projectId, ownerId],
    (projectError, project) => {
      if (projectError) {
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
        [projectId, memberId],
        function (error) {
          if (error) {
            return res.status(500).json({
              success: false,
              message: "Failed to remove member"
            });
          }

          if (this.changes === 0) {
            return res.status(404).json({
              success: false,
              message: "Member not found"
            });
          }

          return res.status(200).json({
            success: true,
            message: "Member removed successfully"
          });
        }
      );
    }
  );
};


module.exports = {
  getProjectMembers,
  addProjectMember,
  removeProjectMember
};