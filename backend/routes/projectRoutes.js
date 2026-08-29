const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMember,
  removeProjectMember
} = require("../controllers/projectController");


// ==========================================
// ALL PROJECT ROUTES ARE PROTECTED
// ==========================================

router.use(protect);


// ==========================================
// CREATE PROJECT
// POST /api/projects
// ==========================================

router.post("/", createProject);


// ==========================================
// GET ALL PROJECTS
// GET /api/projects
// ==========================================

router.get("/", getProjects);


// ==========================================
// GET SINGLE PROJECT
// GET /api/projects/:id
// ==========================================

router.get("/:id", getProjectById);


// ==========================================
// UPDATE PROJECT
// PUT /api/projects/:id
// ==========================================

router.put("/:id", updateProject);


// ==========================================
// DELETE PROJECT
// DELETE /api/projects/:id
// ==========================================

router.delete("/:id", deleteProject);


// ==========================================
// PROJECT MEMBERS
// ==========================================

// GET /api/projects/:id/members
router.get("/:id/members", getProjectMembers);


// POST /api/projects/:id/members
router.post("/:id/members", addProjectMember);


// DELETE /api/projects/:id/members/:memberId
router.delete(
  "/:id/members/:memberId",
  removeProjectMember
);


module.exports = router;