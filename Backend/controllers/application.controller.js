import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import User from "../models/user.model.js";

import {
    rankCandidatesInBatches,
    recommendJobsWithAI
} from "../services/aiMatcher.service.js";

const isValidObjectId = (id) =>
    /^[a-f\d]{24}$/i.test(String(id || ""));

const getValidExperience = (job) => {
    const value =
        job.experienceLevel ??
        job.experience ??
        job.minExperience ??
        job.min_experience;

    const number = Number(value);

    return value !== null &&
        value !== undefined &&
        value !== "" &&
        Number.isFinite(number) &&
        number >= 0
        ? number
        : null;
};

export const checkApplication = async (req, res) => {
    try {
        const jobId = req.params.id;

        if (!isValidObjectId(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        const application = await Application.findOne({
            job: jobId,
            applicant: req.id
        }).select("status createdAt");

        return res.status(200).json({
            applied: Boolean(application),
            application: application
                ? {
                    status: application.status,
                    appliedAt: application.createdAt
                }
                : null,
            success: true
        });

    } catch (error) {
        console.error("Error checking job application:", error);

        return res.status(500).json({
            message: "Failed to check your application status.",
            success: false
        });
    }
};

export const applyJob = async (req, res) => {
    try {
        const userId = req.id;
        const jobId = req.params.id;

        if (!isValidObjectId(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: userId
        });

        if (existingApplication) {
            return res.status(409).json({
                message: "You have already applied for this role.",
                success: false
            });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found.",
                success: false
            });
        }

        let newApplication;

        try {
            newApplication = await Application.create({
                job: jobId,
                applicant: userId
            });

            const jobUpdate = await Job.updateOne(
                { _id: jobId },
                { $addToSet: { applications: newApplication._id } }
            );

            if (!jobUpdate.matchedCount) {
                await Application.deleteOne({
                    _id: newApplication._id
                });

                return res.status(404).json({
                    message: "Job not found.",
                    success: false
                });
            }

        } catch (error) {
            if (newApplication?._id) {
                try {
                    await Application.deleteOne({
                        _id: newApplication._id
                    });
                } catch (cleanupError) {
                    console.error(
                        "Unable to clean up an incomplete job application:",
                        cleanupError
                    );
                }
            }

            if (error.code === 11000) {
                return res.status(409).json({
                    message: "You have already applied for this role.",
                    success: false
                });
            }

            throw error;
        }

        return res.status(201).json({
            message: "Job applied successfully.",
            success: true
        });

    } catch (error) {
        console.error("Error applying to job:", error);

        return res.status(500).json({
            message: "Failed to submit your application.",
            success: false
        });
    }
};

export const getAppliedJobs = async (req, res) => {
    try {
        const application = await Application.find({
            applicant: req.id
        })
            .sort({ createdAt: -1 })
            .populate({
                path: "job",
                options: { sort: { createdAt: -1 } },
                populate: {
                    path: "company",
                    options: { sort: { createdAt: -1 } }
                }
            });

        return res.status(200).json({
            application,
            success: true
        });

    } catch (error) {
        console.error("Error fetching applied jobs:", error);

        return res.status(500).json({
            message: "Failed to fetch your applications.",
            success: false
        });
    }
};

export const getApplicants = async (req, res) => {
    try {
        const jobId = req.params.id;

        if (!isValidObjectId(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        const job = await Job.findOne({
            _id: jobId,
            created_by: req.id
        })
            .populate({
                path: "company",
                select: "companyName logo location"
            })
            .populate({
                path: "applications",
                options: { sort: { createdAt: -1 } },
                populate: {
                    path: "applicant",
                    select: "fullname email phoneNumber profile.bio profile.skills profile.experience profile.education.degree profile.education.branch profile.education.graduationYear profile.resume profile.resumeOriginalName profile.profilePhoto"
                }
            });

        if (!job) {
            return res.status(404).json({
                message: "Job not found.",
                success: false
            });
        }

        return res.status(200).json({
            job,
            success: true
        });

    } catch (error) {
        console.error("Error fetching job applicants:", error);

        return res.status(500).json({
            message: "Failed to fetch applicants.",
            success: false
        });
    }
};

export const updateStatus = async (req, res) => {
    try {
        const status = typeof req.body?.status === "string"
            ? req.body.status.trim().toLowerCase()
            : "";

        const applicationId = req.params.id;

        if (!isValidObjectId(applicationId)) {
            return res.status(400).json({
                message: "Invalid application ID.",
                success: false
            });
        }

        if (!["pending", "accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be pending, accepted, or rejected.",
                success: false
            });
        }

        const application = await Application.findById(
            applicationId
        ).populate({
            path: "job",
            select: "created_by"
        });

        if (
            !application ||
            !application.job ||
            application.job.created_by.toString() !== req.id
        ) {
            return res.status(404).json({
                message: "Application not found.",
                success: false
            });
        }

        application.status = status;
        await application.save();

        return res.status(200).json({
            message: "Status updated successfully.",
            success: true
        });

    } catch (error) {
        console.error("Error updating application status:", error);

        return res.status(500).json({
            message: "Failed to update application status.",
            success: false
        });
    }
};

// --------------------------------------------------
// Recruiter-side AI applicant ranking
// --------------------------------------------------

export const rankApplicantsWithAI = async (req, res) => {
    try {
        const jobId = req.params.id;

        if (!isValidObjectId(jobId)) {
            return res.status(400).json({
                message: "Invalid job ID.",
                success: false
            });
        }

        const job = await Job.findOne({
            _id: jobId,
            created_by: req.id
        }).select(
            "title description requirements requiredSkills minEducation experienceLevel salary location jobType"
        );

        if (!job) {
            return res.status(404).json({
                message: "Job not found.",
                success: false
            });
        }

        const applications = await Application.find({
            job: jobId,
            status: "pending"
        }).populate({
            path: "applicant",
            select: "profile.skills profile.bio profile.experienceYears profile.education.degree profile.education.branch profile.location profile.preferences.minSalary"
        });

        const safeJob = {
            id: job._id.toString(),
            title: job.title || "",
            description: job.description || "",
            requirements: job.requirements || [],
            requiredSkills: job.requiredSkills || [],
            minEducation: job.minEducation || null,
            experienceLevel: getValidExperience(job),
            salary: job.salary,
            location: job.location,
            jobType: job.jobType
        };

        const safeCandidates = applications
            .filter(application => application.applicant)
            .map(application => {
                const profile = application.applicant.profile || {};

                return {
                    id: application.applicant._id.toString(),
                    profile: {
                        skills: profile.skills || [],
                        bio: profile.bio || "",
                        experienceYears: profile.experienceYears ?? 0,
                        education: {
                            degree: profile.education?.degree || null,
                            branch: profile.education?.branch || null
                        },
                        location: profile.location || null,
                        preferences: {
                            minSalary: profile.preferences?.minSalary ?? 0
                        }
                    }
                };
            });

        const result = await rankCandidatesInBatches(
            safeJob,
            safeCandidates
        );

        return res.status(200).json({
            ...result,
            success: true
        });

    } catch (error) {
        console.error("AI applicant ranking failed:", error);

        return res.status(502).json({
            message: "AI ranking service is temporarily unavailable.",
            success: false
        });
    }
};

// --------------------------------------------------
// Candidate-side AI job recommendations
// --------------------------------------------------

export const getAIJobRecommendations = async (req, res) => {
    try {
        const userId = req.id;

        const candidate = await User.findOne({
            _id: userId,
            role: "student"
        }).select(
            "profile.skills profile.bio profile.experience profile.experienceYears profile.education.degree profile.education.branch profile.location profile.preferences.minSalary"
        );

        if (!candidate) {
            return res.status(404).json({
                message: "Candidate profile not found.",
                success: false
            });
        }

        const profile = candidate.profile || {};

        const appliedJobIds = await Application.distinct("job", {
            applicant: userId
        });

        const jobs = await Job.find({
            _id: { $nin: appliedJobIds }
        })
            .select(
                "title description requirements requiredSkills minEducation experienceLevel salary location jobType company createdAt"
            )
            .populate({
                path: "company",
                select: "companyName logo location"
            })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        if (!jobs.length) {
            return res.status(200).json({
                recommendations: [],
                total: 0,
                message: "No new jobs available for recommendations.",
                success: true
            });
        }

        const safeCandidate = {
            id: candidate._id.toString(),
            profile: {
                skills: Array.isArray(profile.skills)
                    ? profile.skills
                    : [],
                bio: profile.bio || "",
                experienceYears: Number(profile.experienceYears) || 0,
                education: {
                    degree: profile.education?.degree || null,
                    branch: profile.education?.branch || null
                },
                location: profile.location || null,
                preferences: {
                    minSalary: profile.preferences?.minSalary ?? 0
                }
            }
        };

        const safeJobs = jobs.map(job => {
            const requirements = Array.isArray(job.requirements)
                ? job.requirements.filter(
                    item =>
                        typeof item === "string" &&
                        item.trim()
                )
                : [];

            const dedicatedSkills = Array.isArray(job.requiredSkills)
                ? job.requiredSkills.filter(
                    item =>
                        typeof item === "string" &&
                        item.trim()
                )
                : [];

            const experienceLevel = getValidExperience(job);

            return {
                id: job._id.toString(),
                title: job.title || "",
                description: job.description || "",
                requirements,
                requiredSkills: dedicatedSkills.length
                    ? dedicatedSkills
                    : requirements,
                minEducation: job.minEducation || null,
                experienceLevel,
                salary: job.salary,
                location: job.location,
                jobType: job.jobType
            };
        });

        console.log(
            "AI JOB EXPERIENCE VALUES:",
            safeJobs.map(job => ({
                id: job.id,
                title: job.title,
                experienceLevel: job.experienceLevel
            }))
        );

        const result = await recommendJobsWithAI(
            safeCandidate,
            safeJobs
        );

        const jobMap = new Map(
            jobs.map(job => [
                job._id.toString(),
                job
            ])
        );

        const recommendations = (result.recommendations || [])
            .map(item => ({
                ...item,
                job: jobMap.get(item.job_id) || null
            }))
            .filter(item => item.job)
            .sort(
                (a, b) =>
                    (b.total_score ?? 0) -
                    (a.total_score ?? 0)
            );

        return res.status(200).json({
            recommendations,
            total: recommendations.length,
            success: true
        });

    } catch (error) {
        console.error(
            "AI job recommendations failed:",
            error
        );

        return res.status(502).json({
            message: "AI job recommendations are temporarily unavailable.",
            success: false
        });
    }
};