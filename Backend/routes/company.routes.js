import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { getCompany, getCompanyById, registerCompany, updateCompany, uploadCompanyLogo } from "../controllers/company.controller.js";
import { rawUpload } from "../middlewares/rawUpload.middleware.js";

const router = express.Router();

router.route("/register").post(isAuthenticated,registerCompany);
router.route("/get").get(isAuthenticated,getCompany);
router.route("/get/:id").get(isAuthenticated,getCompanyById);
router.route("/update/:id").put(isAuthenticated, updateCompany);
router.route("/:id/logo").put(isAuthenticated, rawUpload("5mb"), uploadCompanyLogo);

export default router;
