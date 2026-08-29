const express = require("express");

const router = express.Router();

const protect =
  require("../middleware/authMiddleware");

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getAssignableMembers
} = require("../controllers/taskController");

router.use(protect);


// ==========================================
// GET ASSIGNABLE PROJECT MEMBERS
// ==========================================

router.get(
  "/project/:projectId/members",
  getAssignableMembers
);


// ==========================================
// CREATE TASK
// ==========================================

router.post(
  "/project/:projectId",
  createTask
);


// ==========================================
// GET PROJECT TASKS
// ==========================================

router.get(
  "/project/:projectId",
  getTasks
);


// ==========================================
// UPDATE TASK
// ==========================================

router.put(
  "/:id",
  updateTask
);


// ==========================================
// DELETE TASK
// ==========================================

router.delete(
  "/:id",
  deleteTask
);


module.exports = router;