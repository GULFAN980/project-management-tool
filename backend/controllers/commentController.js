const db = require("../config/database");

// ==========================================
// CHECK TASK ACCESS
// Owner OR Project Member
// ==========================================
const checkTaskAccess = (taskId, userId, callback) => {
  db.get(
    `
    SELECT tasks.id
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
    callback
  );
};


// ==========================================
// CREATE COMMENT
// ==========================================
const createComment = (req, res) => {
  const { task_id, content } = req.body;
  const userId = req.user.id;

  if (!task_id) {
    return res.status(400).json({
      success: false,
      message: "Task ID is required"
    });
  }

  if (!content || typeof content !== "string" || !content.trim()) {
    return res.status(400).json({
      success: false,
      message: "Comment cannot be empty"
    });
  }

  checkTaskAccess(task_id, userId, (accessErr, task) => {
    if (accessErr) {
      console.error("Comment access error:", accessErr.message);

      return res.status(500).json({
        success: false,
        message: "Failed to verify task access"
      });
    }

    if (!task) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this task"
      });
    }

    db.run(
      `
      INSERT INTO comments (task_id, user_id, content)
      VALUES (?, ?, ?)
      `,
      [task_id, userId, content.trim()],
      function (err) {
        if (err) {
          console.error("Create comment error:", err.message);

          return res.status(500).json({
            success: false,
            message: "Failed to add comment"
          });
        }

        db.get(
          `
          SELECT
            comments.id,
            comments.task_id,
            comments.user_id,
            comments.content,
            comments.created_at,
            users.name AS user_name

          FROM comments

          INNER JOIN users
            ON comments.user_id = users.id

          WHERE comments.id = ?
          `,
          [this.lastID],
          (error, comment) => {
            if (error) {
              console.error(
                "Get created comment error:",
                error.message
              );

              return res.status(500).json({
                success: false,
                message:
                  "Comment created but failed to retrieve it"
              });
            }

            return res.status(201).json({
              success: true,
              message: "Comment added successfully",
              comment
            });
          }
        );
      }
    );
  });
};


// ==========================================
// GET TASK COMMENTS
// ==========================================
const getTaskComments = (req, res) => {
  const taskId = Number(req.params.taskId);
  const userId = req.user.id;

  checkTaskAccess(taskId, userId, (accessErr, task) => {
    if (accessErr) {
      console.error(
        "Get comment access error:",
        accessErr.message
      );

      return res.status(500).json({
        success: false,
        message: "Failed to verify task access"
      });
    }

    if (!task) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this task"
      });
    }

    db.all(
      `
      SELECT
        comments.id,
        comments.task_id,
        comments.user_id,
        comments.content,
        comments.created_at,
        users.name AS user_name

      FROM comments

      INNER JOIN users
        ON comments.user_id = users.id

      WHERE comments.task_id = ?

      ORDER BY comments.created_at ASC
      `,
      [taskId],
      (err, comments) => {
        if (err) {
          console.error(
            "Get comments error:",
            err.message
          );

          return res.status(500).json({
            success: false,
            message: "Failed to fetch comments"
          });
        }

        return res.status(200).json({
          success: true,
          comments
        });
      }
    );
  });
};


// ==========================================
// DELETE COMMENT
// ==========================================
const deleteComment = (req, res) => {
  const commentId = Number(req.params.id);
  const userId = req.user.id;

  db.run(
    `
    DELETE FROM comments
    WHERE id = ?
      AND user_id = ?
    `,
    [commentId, userId],
    function (err) {
      if (err) {
        console.error(
          "Delete comment error:",
          err.message
        );

        return res.status(500).json({
          success: false,
          message: "Failed to delete comment"
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          success: false,
          message: "Comment not found or unauthorized"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Comment deleted successfully"
      });
    }
  );
};


// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  createComment,
  getTaskComments,
  deleteComment
};