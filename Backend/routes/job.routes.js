import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { requireRecruiter } from "../middlewares/requireRole.js";
import {
    getAdminJobs,
    getAllJobs,
    getJobById,
    postJob,
    updateJob,
    updateJobEducation
} from "../controllers/job.controller.js";

const router = express.Router();

router.route("/post").post(isAuthenticated, requireRecruiter, postJob);
router.route("/get").get(getAllJobs);
router.route("/getadminjobs").get(isAuthenticated, requireRecruiter, getAdminJobs);
router.route("/get/:id").get(getJobById);
router.route("/update/:id")
    .patch(isAuthenticated, requireRecruiter, updateJob);
router.route("/update-education/:id")
    .patch(isAuthenticated, requireRecruiter, updateJobEducation);
export default router;
