const db = require("../config/database");

// ==========================================
// CHECK PROJECT ACCESS
// Owner OR Project Member
// ==========================================
const checkProjectAccess = (projectId, userId, callback) => {
  db.get(
    `
    SELECT projects.id
    FROM projects
    LEFT JOIN project_members
      ON projects.id = project_members.project_id
    WHERE projects.id = ?
      AND (
        projects.created_by = ?
        OR project_members.user_id = ?
      )
    `,
    [projectId, userId, userId],
    callback
  );
};


// ==========================================
// CREATE TASK
// ==========================================
const createTask = (req, res) => {
  const projectId = Number(req.params.projectId);
  const userId = req.user.id;

  const {
    title,
    description = "",
    priority = "medium",
    due_date = null,
    assigned_to = null
  } = req.body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Task title is required"
    });
  }

  checkProjectAccess(projectId, userId, (accessErr, project) => {
    if (accessErr) {
      console.error("Project access error:", accessErr.message);

      return res.status(500).json({
        success: false,
        message: "Failed to verify project access"
      });
    }

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this project"
      });
    }

    // If a member is assigned, verify that the user belongs to project
    const createTaskInDatabase = () => {
      db.run(
        `
        INSERT INTO tasks (
          project_id,
          title,
          description,
          priority,
          status,
          created_by,
          due_date,
          assigned_to
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          projectId,
          title.trim(),
          description || "",
          priority || "medium",
          "todo",
          userId,
          due_date || null,
          assigned_to || null
        ],
        function (err) {
          if (err) {
            console.error("Create task error:", err.message);

            return res.status(500).json({
              success: false,
              message: "Failed to create task"
            });
          }

          return res.status(201).json({
            success: true,
            message: "Task created successfully",
            task: {
              id: this.lastID,
              project_id: projectId,
              title: title.trim(),
              description: description || "",
              priority: priority || "medium",
              status: "todo",
              created_by: userId,
              due_date: due_date || null,
              assigned_to: assigned_to || null
            }
          });
        }
      );
    };

    if (!assigned_to) {
      return createTaskInDatabase();
    }

    db.get(
      `
  SELECT id
  FROM users
  WHERE id = ?
    AND (
      id = (
        SELECT created_by
        FROM projects
        WHERE id = ?
      )
      OR id IN (
        SELECT user_id
        FROM project_members
        WHERE project_id = ?
      )
    )
  `,
      [assigned_to, projectId, projectId],
      (memberErr, member) => {
        if (memberErr) {
          console.error(
            "Member verification error:",
            memberErr.message
          );

          return res.status(500).json({
            success: false,
            message: "Failed to verify assigned member"
          });
        }

        if (!member) {
          return res.status(400).json({
            success: false,
            message:
              "Selected user is not a member of this project"
          });
        }

        createTaskInDatabase();
      }
    );
  });
};


// ==========================================
// GET PROJECT TASKS
// ==========================================
const getTasks = (req, res) => {
  const projectId = Number(req.params.projectId);
  const userId = req.user.id;

  checkProjectAccess(projectId, userId, (accessErr, project) => {
    if (accessErr) {
      console.error("Project access error:", accessErr.message);

      return res.status(500).json({
        success: false,
        message: "Failed to verify project access"
      });
    }

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this project"
      });
    }

    db.all(
      `
      SELECT
        tasks.*,
        users.name AS assigned_user_name,
        users.email AS assigned_user_email

      FROM tasks

      LEFT JOIN users
        ON tasks.assigned_to = users.id

      WHERE tasks.project_id = ?

      ORDER BY tasks.created_at DESC
      `,
      [projectId],
      (err, tasks) => {
        if (err) {
          console.error("Get tasks error:", err.message);

          return res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
          });
        }

        return res.status(200).json({
          success: true,
          tasks
        });
      }
    );
  });
};


// ==========================================
// UPDATE TASK
// ==========================================
const updateTask = (req, res) => {
  const taskId = Number(req.params.id);
  const userId = req.user.id;

  const {
    title,
    description,
    priority,
    status,
    due_date,
    assigned_to
  } = req.body;

  db.get(
    `
    SELECT
      tasks.*,
      projects.id AS project_exists

    FROM tasks

    INNER JOIN projects
      ON tasks.project_id = projects.id

    LEFT JOIN project_members
      ON projects.id = project_members.project_id

    WHERE tasks.id = ?
      AND (
        projects.created_by = ?
        OR project_members.user_id = ?
      )
    `,
    [taskId, userId, userId],
    (err, task) => {
      if (err) {
        console.error("Find task error:", err.message);

        return res.status(500).json({
          success: false,
          message: "Failed to find task"
        });
      }

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found or access denied"
        });
      }

      const newTitle =
        typeof title === "string" && title.trim()
          ? title.trim()
          : task.title;

      const newDescription =
        description !== undefined
          ? description
          : task.description;

      const newPriority =
        priority || task.priority;

      const newStatus =
        status || task.status;

      const newDueDate =
        due_date !== undefined
          ? due_date || null
          : task.due_date;

      const newAssignedTo =
        assigned_to !== undefined
          ? assigned_to || null
          : task.assigned_to;
      // Validate assigned member
      if (newAssignedTo) {
        db.get(
          `
    SELECT id
    FROM users
    WHERE id = ?
      AND (
        id = (
          SELECT created_by
          FROM projects
          WHERE id = ?
        )
        OR id IN (
          SELECT user_id
          FROM project_members
          WHERE project_id = ?
        )
      )
    `,
          [newAssignedTo, task.project_id, task.project_id],
          
          (memberErr, validMember) => {
            if (memberErr) {
              console.error(
                "Assigned member validation error:",
                memberErr.message
              );

              return res.status(500).json({
                success: false,
                message: "Failed to verify assigned member"
              });
            }

            if (!validMember) {
              return res.status(400).json({
                success: false,
                message:
                  "Selected user is not a member of this project"
              });
            }

            updateTaskInDatabase();
          }
        );

        return;
      }

      db.run(
        `
        UPDATE tasks

        SET
          title = ?,
          description = ?,
          priority = ?,
          status = ?,
          due_date = ?,
          assigned_to = ?

        WHERE id = ?
        `,
        [
          newTitle,
          newDescription,
          newPriority,
          newStatus,
          newDueDate,
          newAssignedTo,
          taskId
        ],
        function (updateErr) {
          if (updateErr) {
            console.error(
              "Update task error:",
              updateErr.message
            );

            return res.status(500).json({
              success: false,
              message: "Failed to update task"
            });
          }

          return res.status(200).json({
            success: true,
            message: "Task updated successfully"
          });
        }
      );
    }
  );
};


// ==========================================
// DELETE TASK
// ==========================================
const deleteTask = (req, res) => {
  const taskId = Number(req.params.id);
  const userId = req.user.id;

  db.get(
    `
    SELECT
      tasks.id,
      tasks.project_id

    FROM tasks

    INNER JOIN projects
      ON tasks.project_id = projects.id

    LEFT JOIN project_members
      ON projects.id = project_members.project_id

    WHERE tasks.id = ?
      AND (
        projects.created_by = ?
        OR project_members.user_id = ?
      )
    `,
    [taskId, userId, userId],
    (findErr, task) => {
      if (findErr) {
        console.error(
          "Find task error:",
          findErr.message
        );

        return res.status(500).json({
          success: false,
          message: "Failed to verify task"
        });
      }

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found or access denied"
        });
      }

      db.run(
        `
        DELETE FROM tasks
        WHERE id = ?
        `,
        [taskId],
        function (deleteErr) {
          if (deleteErr) {
            console.error(
              "Delete task error:",
              deleteErr.message
            );

            return res.status(500).json({
              success: false,
              message: "Failed to delete task"
            });
          }

          return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
          });
        }
      );
    }
  );
};

// ==========================================
// GET ASSIGNABLE PROJECT MEMBERS
// ==========================================
const getAssignableMembers = (req, res) => {
  const projectId = Number(req.params.projectId);
  const userId = req.user.id;

  if (!projectId) {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID"
    });
  }

  // Check whether current user can access this project
  checkProjectAccess(
    projectId,
    userId,
    (accessErr, project) => {

      if (accessErr) {
        console.error(
          "Assignable members access error:",
          accessErr.message
        );

        return res.status(500).json({
          success: false,
          message: "Failed to verify project access"
        });
      }

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "You do not have access to this project"
        });
      }

      db.all(
        `
        SELECT DISTINCT
          users.id,
          users.name,
          users.email
        FROM users
        WHERE users.id = (
          SELECT created_by
          FROM projects
          WHERE id = ?
        )

        OR users.id IN (
          SELECT user_id
          FROM project_members
          WHERE project_id = ?
        )

        ORDER BY users.name ASC
        `,
        [projectId, projectId],
        (err, members) => {

          if (err) {
            console.error(
              "Get assignable members error:",
              err.message
            );

            return res.status(500).json({
              success: false,
              message: "Failed to load assignable members"
            });
          }

          return res.status(200).json({
            success: true,
            members: members || []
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
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getAssignableMembers
};