import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { requireRecruiter } from "../middlewares/requireRole.js";
import { getCompany, getCompanyById, registerCompany, updateCompany, uploadCompanyLogo } from "../controllers/company.controller.js";
import { rawUpload } from "../middlewares/rawUpload.middleware.js";

const router = express.Router();

router.route("/register").post(isAuthenticated, requireRecruiter, registerCompany);
router.route("/get").get(isAuthenticated, requireRecruiter, getCompany);
router.route("/get/:id").get(isAuthenticated, requireRecruiter, getCompanyById);
router.route("/update/:id").put(isAuthenticated, requireRecruiter, updateCompany);
router.route("/:id/logo").put(isAuthenticated, requireRecruiter, rawUpload("5mb"), uploadCompanyLogo);

export default router;
