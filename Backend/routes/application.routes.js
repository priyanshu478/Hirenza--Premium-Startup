import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { requireRecruiter, requireStudent } from "../middlewares/requireRole.js";
import { applyJob, getApplicants, getAppliedJobs, updateStatus } from "../controllers/application.controller.js";
 
const router = express.Router();

router.route("/apply/:id").post(isAuthenticated, requireStudent, applyJob);
router.route("/get").get(isAuthenticated, requireStudent, getAppliedJobs);
router.route("/:id/applicants").get(isAuthenticated, requireRecruiter, getApplicants);
router.route("/status/:id/update").post(isAuthenticated, requireRecruiter, updateStatus);
 

export default router;
