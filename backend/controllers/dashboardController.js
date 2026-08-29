const db = require("../config/database");

const getDashboardStats = (req, res) => {
  const userId = req.user.id;

  const queries = {
    totalProjects: `
      SELECT COUNT(*) AS count
      FROM projects
      WHERE created_by = ?
    `,

    totalTasks: `
      SELECT COUNT(*) AS count
      FROM tasks
      WHERE created_by = ?
    `,

    todoTasks: `
      SELECT COUNT(*) AS count
      FROM tasks
      WHERE created_by = ?
      AND status = 'todo'
    `,

    inProgressTasks: `
      SELECT COUNT(*) AS count
      FROM tasks
      WHERE created_by = ?
      AND status = 'in_progress'
    `,

    completedTasks: `
      SELECT COUNT(*) AS count
      FROM tasks
      WHERE created_by = ?
      AND status = 'completed'
    `
  };

  db.get(
    queries.totalProjects,
    [userId],
    (err, totalProjects) => {
      if (err) {
        console.error("Dashboard error:", err.message);

        return res.status(500).json({
          success: false,
          message: "Failed to load dashboard statistics"
        });
      }

      db.get(
        queries.totalTasks,
        [userId],
        (err, totalTasks) => {
          if (err) {
            return res.status(500).json({
              success: false,
              message: "Failed to load task statistics"
            });
          }

          db.get(
            queries.todoTasks,
            [userId],
            (err, todoTasks) => {
              if (err) {
                return res.status(500).json({
                  success: false,
                  message: "Failed to load To Do tasks"
                });
              }

              db.get(
                queries.inProgressTasks,
                [userId],
                (err, inProgressTasks) => {
                  if (err) {
                    return res.status(500).json({
                      success: false,
                      message: "Failed to load In Progress tasks"
                    });
                  }

                  db.get(
                    queries.completedTasks,
                    [userId],
                    (err, completedTasks) => {
                      if (err) {
                        return res.status(500).json({
                          success: false,
                          message: "Failed to load completed tasks"
                        });
                      }

                      return res.status(200).json({
                        success: true,
                        stats: {
                          totalProjects: totalProjects.count,
                          totalTasks: totalTasks.count,
                          todo: todoTasks.count,
                          inProgress: inProgressTasks.count,
                          completed: completedTasks.count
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
    }
  );
};

module.exports = {
  getDashboardStats
};