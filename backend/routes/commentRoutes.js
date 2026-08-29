const express = require("express");

const router = express.Router();

const protect =
  require("../middleware/authMiddleware");

const {
  createComment,
  getTaskComments,
  deleteComment
} = require("../controllers/commentController");


// ==========================================
// CREATE COMMENT
// POST /api/comments
// ==========================================

router.post(
  "/",
  protect,
  createComment
);


// ==========================================
// GET TASK COMMENTS
// GET /api/comments/task/:taskId
// ==========================================

router.get(
  "/task/:taskId",
  protect,
  getTaskComments
);


// ==========================================
// DELETE COMMENT
// DELETE /api/comments/:id
// ==========================================

router.delete(
  "/:id",
  protect,
  deleteComment
);


module.exports = router;