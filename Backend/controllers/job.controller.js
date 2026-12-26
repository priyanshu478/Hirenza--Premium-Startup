import { Job } from "../models/job.model.js";
import Company from "../models/company.model.js";

const JOB_TYPES = ["full-time", "part-time", "contract", "internship"];

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function queryNumber(value) {
    if (typeof value !== "string" || value.trim() === "") return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

// admin post krega job
export const postJob = async (req, res) => {
    try {
        const {
            title,
            description,
            requirements,
            requiredSkills,
            salary,
            location,
            jobType,
            experience,
            position,
            companyId,
            minEducation
        } = req.body;

        const userId = req.id;

        const salaryValue = Number(salary);
        const experienceValue = Number(experience);
        const positionValue = Number(position);

        const parsedRequirements = Array.isArray(requirements)
        ? requirements
            .filter((requirement) => typeof requirement === "string")
            .map((requirement) => requirement.trim())
            .filter(Boolean)
        : typeof requirements === "string"
            ? requirements.split(",").map((requirement) => requirement.trim()).filter(Boolean)
            : [];

        const parsedRequiredSkills = Array.isArray(requiredSkills)
            ? requiredSkills
                .filter((skill) => typeof skill === "string")
                .map((skill) => skill.trim())
                .filter(Boolean)
            : typeof requiredSkills === "string"
                ? requiredSkills.split(",").map((skill) => skill.trim()).filter(Boolean)
                : [];

        if (
            typeof title !== "string" || !title.trim()
            || typeof description !== "string" || !description.trim()
            || parsedRequirements.length === 0
            || salary === undefined || salary === null || (typeof salary === "string" && !salary.trim())
            || !Number.isFinite(salaryValue) || salaryValue < 0
            || typeof location !== "string" || !location.trim()
            || !JOB_TYPES.includes(jobType)
            || experience === undefined || experience === null || (typeof experience === "string" && !experience.trim())
            || !Number.isFinite(experienceValue) || experienceValue < 0
            || !Number.isInteger(positionValue) || positionValue < 1
            || typeof companyId !== "string" || !/^[a-f\d]{24}$/i.test(companyId)
            || (
                minEducation !== undefined
                && minEducation !== null
                && (
                    typeof minEducation !== "string"
                    || !["high school", "diploma", "bachelors", "masters", "phd"].includes(minEducation)
                )
            )
        ) {
            return res.status(400).json({
                message: "Complete every required job field with valid values.",
                success: false
            });
        }

        const company = await Company.findOne({ _id: companyId, userId });

        if (!company) {
            return res.status(404).json({
                message: "Select a company that belongs to your account.",
                success: false,
            });
        }

        const job = await Job.create({
            title: title.trim(),
            description: description.trim(),
            requirements: parsedRequirements,
            requiredSkills: parsedRequiredSkills,
            minEducation: minEducation || null,
            salary: salaryValue,
            location: location.trim(),
            jobType,
            experienceLevel: experienceValue,
            position: positionValue,
            company: companyId,
            created_by: userId
        });

        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        });
    } catch (error) {
        console.error("Error posting job:", error);
        return res.status(500).json({
            message: "Failed to create job.",
            success: false
        });
    }
};

// student k liye
export const getAllJobs = async (req, res) => {
    try {
        const keyword = typeof req.query.keyword === "string" ? req.query.keyword.trim().slice(0, 100) : "";
        const location = typeof req.query.location === "string" ? req.query.location.trim().slice(0, 100) : "";
        const jobType = typeof req.query.jobType === "string" ? req.query.jobType : "";

        if (jobType && !JOB_TYPES.includes(jobType)) {
            return res.status(400).json({
                message: "Invalid job type filter.",
                success: false,
            });
        }

        const minSalary = queryNumber(req.query.minSalary);
        const maxSalary = queryNumber(req.query.maxSalary);
        const minExperience = queryNumber(req.query.minExperience);
        const maxExperience = queryNumber(req.query.maxExperience);

        if ([minSalary, maxSalary, minExperience, maxExperience].includes(null)) {
            return res.status(400).json({ message: "Numeric filters must be valid numbers.", success: false });
        }

        if (
            (minSalary !== undefined && minSalary < 0)
            || (maxSalary !== undefined && maxSalary < 0)
            || (minExperience !== undefined && minExperience < 0)
            || (maxExperience !== undefined && maxExperience < 0)
            || (minSalary !== undefined && maxSalary !== undefined && minSalary > maxSalary)
            || (minExperience !== undefined && maxExperience !== undefined && minExperience > maxExperience)
        ) {
            return res.status(400).json({ message: "Check the selected salary and experience ranges.", success: false });
        }

        const clauses = [];

        if (keyword) {
            const pattern = new RegExp(escapeRegex(keyword), "i");
            clauses.push({ $or: [{ title: pattern }, { description: pattern }] });
        }

        if (location) clauses.push({ location: new RegExp(escapeRegex(location), "i") });
        if (jobType) clauses.push({ jobType });

        if (minSalary !== undefined || maxSalary !== undefined) {
            clauses.push({
                salary: {
                    ...(minSalary !== undefined ? { $gte: minSalary } : {}),
                    ...(maxSalary !== undefined ? { $lte: maxSalary } : {})
                }
            });
        }

        if (minExperience !== undefined || maxExperience !== undefined) {
            clauses.push({
                experienceLevel: {
                    ...(minExperience !== undefined ? { $gte: minExperience } : {}),
                    ...(maxExperience !== undefined ? { $lte: maxExperience } : {})
                }
            });
        }

        const query = clauses.length ? { $and: clauses } : {};
        const requestedPage = typeof req.query.page === "string" ? Number(req.query.page) : 1;
        const requestedLimit = Number(req.query.limit);
        const requestedPageNumber = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
        const limit = Number.isInteger(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 50) : 12;

        const sort = req.query.sort === "oldest"
            ? { createdAt: 1 }
            : req.query.sort === "salary-asc"
                ? { salary: 1, createdAt: -1 }
                : req.query.sort === "salary-desc"
                    ? { salary: -1, createdAt: -1 }
                    : { createdAt: -1 };

        const total = await Job.countDocuments(query);
        const pages = Math.ceil(total / limit);
        const page = pages ? Math.min(requestedPageNumber, pages) : 1;

        const jobs = await Job.find(query)
            .select("-applications -created_by")
            .populate({ path: "company", select: "companyName logo location website description" })
            .sort(sort)
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            jobs,
            pagination: { page, limit, total, pages },
            success: true
        });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return res.status(500).json({ message: "Failed to fetch jobs.", success: false });
    }
};

// student
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;

        if (!/^[a-f\d]{24}$/i.test(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        const job = await Job.findById(jobId)
            .select("-applications -created_by")
            .populate({
                path: "company",
                select: "companyName logo location website description",
            });

        if (!job) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            });
        }

        return res.status(200).json({ job, success: true });
    } catch (error) {
        console.error("Error fetching job:", error);
        return res.status(500).json({
            message: "Failed to fetch job.",
            success: false
        });
    }
};

// admin kitne job create kra hai abhi tk
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;
        const companies = await Company.find({ userId: adminId }).select("_id");
        const jobOwnership = [{ created_by: adminId }];

        if (companies.length) {
            jobOwnership.push({ company: { $in: companies.map((company) => company._id) } });
        }

        const jobs = await Job.find({ $or: jobOwnership })
            .populate({ path: "company", select: "companyName logo" })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            jobs,
            success: true
        });
    } catch (error) {
        console.error("Error fetching recruiter jobs:", error);
        return res.status(500).json({ message: "Failed to fetch recruiter jobs.", success: false });
    }
};


// Recruiter updates minimum education for an existing job
export const updateJobEducation = async (req, res) => {
    try {
        const { id } = req.params;
        const { minEducation } = req.body;

        const allowedEducation = [
            "high school",
            "diploma",
            "bachelors",
            "masters",
            "phd"
        ];

        if (!/^[a-f\d]{24}$/i.test(id)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        if (!allowedEducation.includes(minEducation)) {
            return res.status(400).json({
                message: "Invalid minimum education value.",
                success: false
            });
        }

        const companies = await Company.find({ userId: req.id }).select("_id");
        const jobOwnership = [{ created_by: req.id }];

        if (companies.length) {
            jobOwnership.push({
                company: { $in: companies.map((company) => company._id) }
            });
        }

        const job = await Job.findOneAndUpdate(
            {
                _id: id,
                $or: jobOwnership
            },
            { $set: { minEducation } },
            { new: true, runValidators: true }
        );

        if (!job) {
            return res.status(404).json({
                message: "Job not found or you are not authorized to update it.",
                success: false
            });
        }

        return res.status(200).json({
            message: "Minimum education updated successfully.",
            job,
            success: true
        });
    } catch (error) {
        console.error("Error updating job education:", error);
        return res.status(500).json({
            message: "Failed to update minimum education.",
            success: false
        });
    }
};



export const updateJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[a-f\d]{24}$/i.test(id)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        const allowedFields = [
            "title",
            "description",
            "requirements",
            "requiredSkills",
            "minEducation",
            "experienceLevel",
            "salary",
            "location",
            "jobType",
            "position"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const normalizeList = (value) => {
            if (typeof value === "string") {
                return value
                    .split(/\n|,/)
                    .map(item => item.trim())
                    .filter(Boolean);
            }

            if (Array.isArray(value) &&
                value.every(item => typeof item === "string")) {
                return value.map(item => item.trim()).filter(Boolean);
            }

            return null;
        };

        for (const field of ["requirements", "requiredSkills"]) {
            if (updates[field] !== undefined) {
                const normalized = normalizeList(updates[field]);

                if (!normalized) {
                    return res.status(400).json({
                        message: `Invalid ${field}.`,
                        success: false
                    });
                }

                updates[field] = normalized;
            }
        }

        const allowedEducation = [
            "high school",
            "diploma",
            "bachelors",
            "masters",
            "phd"
        ];

        if (updates.minEducation !== undefined &&
            updates.minEducation !== null &&
            updates.minEducation !== "" &&
            !allowedEducation.includes(updates.minEducation)) {
            return res.status(400).json({
                message: "Invalid minimum education.",
                success: false
            });
        }

        if (updates.minEducation === "") {
            updates.minEducation = null;
        }

        for (const field of ["salary", "experienceLevel", "position"]) {
            if (updates[field] !== undefined) {
                const value = Number(updates[field]);

                if (!Number.isFinite(value) || value < 0) {
                    return res.status(400).json({
                        message: `Invalid ${field}.`,
                        success: false
                    });
                }

                updates[field] = value;
            }
        }

        if (!Object.keys(updates).length) {
            return res.status(400).json({
                message: "No valid fields provided.",
                success: false
            });
        }

        const companies = await Company.find({
            userId: req.id
        }).select("_id");

        const jobOwnership = [{ created_by: req.id }];

        if (companies.length) {
            jobOwnership.push({
                company: {
                    $in: companies.map(company => company._id)
                }
            });
        }

        const job = await Job.findOneAndUpdate(
            {
                _id: id,
                $or: jobOwnership
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!job) {
            return res.status(404).json({
                message: "Job not found or unauthorized.",
                success: false
            });
        }

        return res.status(200).json({
            message: "Job updated successfully.",
            job,
            success: true
        });

    } catch (error) {
        console.error("Error updating job:", error);

        return res.status(500).json({
            message: "Failed to update job.",
            success: false
        });
    }
};
