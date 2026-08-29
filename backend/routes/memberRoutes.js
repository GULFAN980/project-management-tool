const express = require("express");

const router = express.Router();

const protect =
  require("../middleware/authMiddleware");

const {
  getProjectMembers,
  addProjectMember,
  removeProjectMember
} = require("../controllers/memberController");


router.get(
  "/:projectId/members",
  protect,
  getProjectMembers
);


router.post(
  "/:projectId/members",
  protect,
  addProjectMember
);


router.delete(
  "/:projectId/members/:memberId",
  protect,
  removeProjectMember
);


module.exports = router;