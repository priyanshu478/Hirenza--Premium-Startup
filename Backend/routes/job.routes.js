import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { requireRecruiter } from "../middlewares/requireRole.js";
import { getAdminJobs, getAllJobs, getJobById, postJob } from "../controllers/job.controller.js";

const router = express.Router();

router.route("/post").post(isAuthenticated, requireRecruiter, postJob);
router.route("/get").get(getAllJobs);
router.route("/getadminjobs").get(isAuthenticated, requireRecruiter, getAdminJobs);
router.route("/get/:id").get(getJobById);

export default router;
