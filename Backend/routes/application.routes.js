import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { requireRecruiter, requireStudent } from "../middlewares/requireRole.js";
import {
    applyJob,
    checkApplication,
    getApplicants,
    getAppliedJobs,
    updateStatus,
    rankApplicantsWithAI,
    getAIJobRecommendations
} from "../controllers/application.controller.js";
const router = express.Router();

router.route("/apply/:id").post(isAuthenticated, requireStudent, applyJob);
router.route("/check/:id").get(isAuthenticated, requireStudent, checkApplication);
router.route("/get").get(isAuthenticated, requireStudent, getAppliedJobs);
router.route("/:id/applicants").get(isAuthenticated, requireRecruiter, getApplicants);
router.route("/:id/ai-rank").post(isAuthenticated, requireRecruiter, rankApplicantsWithAI);
router.route("/status/:id/update").post(isAuthenticated, requireRecruiter, updateStatus);
router.route("/recommendations").get(
    isAuthenticated,
    requireStudent,
    getAIJobRecommendations
);
export default router;
