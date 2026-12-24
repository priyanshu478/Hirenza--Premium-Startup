import  User  from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import PendingRegistration from "../models/pendingRegistration.model.js";
import { sendVerificationEmail } from "../utils/email.js";
import { deleteCloudinaryAsset, isValidImageUpload, isValidPdfUpload, uploadImageBuffer, uploadPdfBuffer } from "../utils/cloudinary.js";

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
const authCookieOptions = {
    httpOnly: true,
    sameSite: isProduction ? "none" : "strict",
    secure: isProduction,
    path: "/",
};

function hashOtp(otp, salt) {
    const secret = process.env.SECRET_KEY;
    if (!secret) throw new Error("SECRET_KEY must be configured before email verification can be used.");
    return createHmac("sha256", secret).update(`${salt}:${otp}`).digest("hex");
}

function validOtp(storedHash, submittedHash) {
    const expected = Buffer.from(storedHash, "hex");
    const actual = Buffer.from(submittedHash, "hex");
    return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export const register = async (req, res) => {
    try{
        const fullname = typeof req.body?.fullname === "string" ? req.body.fullname.trim() : "";
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const phoneNumber = typeof req.body?.phoneNumber === "string" ? req.body.phoneNumber.trim() : "";
        const { password, role } = req.body || {};
        if(!fullname || !email || !phoneNumber || typeof password !== "string" || password.length < 6 || !["student", "recruiter"].includes(role)){
            return res.status(400).json({
                message:"Enter your name, a valid email, phone number, a password of at least 6 characters, and a valid account type.",
                success: false
            });
        };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Enter a valid email address.", success: false });
        }
        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({
                message: 'User already exist with this email.',
                success: false,
            })
        }
        const now = new Date();
        let pending = await PendingRegistration.findOne({ email }).select("+passwordHash +otpHash +otpSalt");
        if (pending && now.getTime() - pending.lastSentAt.getTime() < OTP_RESEND_DELAY_MS) {
            const retryAfterSeconds = Math.ceil((OTP_RESEND_DELAY_MS - (now.getTime() - pending.lastSentAt.getTime())) / 1000);
            return res.status(429).json({
                message: `Please wait ${retryAfterSeconds} seconds before requesting another code.`,
                success: false,
                retryAfterSeconds,
            });
        }

        const otp = randomInt(0, 1000000).toString().padStart(6, "0");
        const otpSalt = randomBytes(16).toString("hex");
        const passwordHash = await bcrypt.hash(password, 10);
        if (!pending) pending = new PendingRegistration({ email });
        pending.fullname = fullname;
        pending.phoneNumber = phoneNumber;
        pending.passwordHash = passwordHash;
        pending.role = role;
        pending.otpHash = hashOtp(otp, otpSalt);
        pending.otpSalt = otpSalt;
        pending.attempts = 0;
        pending.lastSentAt = now;
        pending.expiresAt = new Date(now.getTime() + OTP_LIFETIME_MS);
        await pending.save();

        try {
            await sendVerificationEmail({ to: email, fullname, code: otp });
        } catch (emailError) {
            console.error("Unable to send registration verification email:", {
                code: emailError?.code,
                command: emailError?.command,
                responseCode: emailError?.responseCode,
                message: emailError instanceof Error ? emailError.message : "Unknown email delivery error.",
            });
            await PendingRegistration.deleteOne({ _id: pending._id });
            return res.status(503).json({
                message: "Email delivery is temporarily unavailable. Please try again later.",
                success: false,
            });
        }

        return res.status(200).json({
            message: "Verification code sent. Check your email.",
            email,
            expiresInSeconds: OTP_LIFETIME_MS / 1000,
            success: true
        });
    } catch (error) {
        console.error("Error registering user:", error);
        return res.status(500).json({
            message: "Failed to create account. Please try again.",
            success: false
        });
    }
}

export const resendVerification = async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Enter a valid email address.", success: false });
        }

        const pending = await PendingRegistration.findOne({ email }).select("+otpHash +otpSalt");
        if (!pending) {
            return res.status(404).json({ message: "No pending signup found. Start signup again.", success: false });
        }

        const now = new Date();
        const elapsedMs = now.getTime() - pending.lastSentAt.getTime();
        if (elapsedMs < OTP_RESEND_DELAY_MS) {
            const retryAfterSeconds = Math.ceil((OTP_RESEND_DELAY_MS - elapsedMs) / 1000);
            return res.status(429).json({
                message: `Please wait ${retryAfterSeconds} seconds before requesting another code.`,
                retryAfterSeconds,
                success: false,
            });
        }

        const otp = randomInt(0, 1000000).toString().padStart(6, "0");
        const otpSalt = randomBytes(16).toString("hex");
        const otpHash = hashOtp(otp, otpSalt);
        try {
            await sendVerificationEmail({ to: email, fullname: pending.fullname, code: otp });
        } catch (emailError) {
            console.error("Unable to resend registration verification email:", {
                code: emailError?.code,
                command: emailError?.command,
                responseCode: emailError?.responseCode,
                message: emailError instanceof Error ? emailError.message : "Unknown email delivery error.",
            });
            return res.status(503).json({
                message: "Email delivery is temporarily unavailable. Please try again later.",
                success: false,
            });
        }

        pending.otpHash = otpHash;
        pending.otpSalt = otpSalt;
        pending.attempts = 0;
        pending.lastSentAt = now;
        pending.expiresAt = new Date(now.getTime() + OTP_LIFETIME_MS);
        await pending.save();

        return res.status(200).json({
            message: "A new verification code was sent. Check your email.",
            email,
            expiresInSeconds: OTP_LIFETIME_MS / 1000,
            success: true,
        });
    } catch (error) {
        console.error("Error resending registration verification email:", error);
        return res.status(500).json({ message: "Unable to resend your verification code right now. Please try again.", success: false });
    }
}

export const verifyEmail = async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({ message: "Enter a valid email and the 6-digit verification code.", success: false });
        }

        const pending = await PendingRegistration.findOne({ email }).select("+passwordHash +otpHash +otpSalt");
        if (!pending) {
            return res.status(400).json({ message: "No pending signup found. Request a new verification code.", success: false });
        }
        if (pending.expiresAt.getTime() <= Date.now()) {
            await PendingRegistration.deleteOne({ _id: pending._id });
            return res.status(400).json({ message: "That code has expired. Request a new one.", success: false });
        }
        if (pending.attempts >= MAX_OTP_ATTEMPTS) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new verification code.", success: false });
        }

        pending.attempts += 1;
        await pending.save();
        if (!validOtp(pending.otpHash, hashOtp(otp, pending.otpSalt))) {
            return res.status(400).json({
                message: pending.attempts >= MAX_OTP_ATTEMPTS
                    ? "Too many incorrect attempts. Request a new verification code."
                    : "That verification code is incorrect.",
                success: false,
            });
        }

        try {
            await User.create({
                fullname: pending.fullname,
                email: pending.email,
                phoneNumber: pending.phoneNumber,
                password: pending.passwordHash,
                role: pending.role,
            });
        } catch (error) {
            if (error.code === 11000) {
                await PendingRegistration.deleteOne({ _id: pending._id });
                return res.status(409).json({ message: "An account already exists with this email.", success: false });
            }
            throw error;
        }
        await PendingRegistration.deleteOne({ _id: pending._id });

        return res.status(201).json({
            message: "Email verified and account created. You can now sign in.",
            success: true,
        });
    } catch (error) {
        console.error("Error verifying registration email:", error);
        return res.status(500).json({ message: "Unable to verify your email right now. Please try again.", success: false });
    }
}

export const login = async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const { password, role } = req.body || {};
        
        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        };
        // check role is correct or not
        if (role !== user.role) {
            return res.status(400).json({
                message: "Account doesn't exist with current role.",
                success: false
            })
        };

        const tokenData = {
            userId: user._id
        }
        const token = await jwt.sign(tokenData, process.env.SECRET_KEY, { expiresIn: '1d' });

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }

        return res.status(200).cookie("token", token, {
            ...authCookieOptions,
            maxAge: 24 * 60 * 60 * 1000,
        }).json({
            message: `Welcome back ${user.fullname}`,
            user,
            success: true
        })
    } catch (error) {
        console.error("Error logging in:", error);
        return res.status(500).json({
            message: "Unable to sign in right now. Please try again.",
            success: false
        });
    }
}

export const logout = async (req, res) => {
    try {
        return res.status(200).clearCookie("token", authCookieOptions).json({
            message: "Logged out successfully.",
            success: true
        })
    } catch (error) {
        console.error("Error logging out:", error);
        return res.status(500).json({
            message: "Unable to sign out right now. Please try again.",
            success: false
        });
    }
}

// export const updateProfile = async (req, res) => {
//     try {
//         const user = await User.findById(req.id);

//         if (!user) {
//             return res.status(400).json({
//                 message: "User not found.",
//                 success: false
//             })
//         }

//         const { fullname, email, phoneNumber, bio, skills } = req.body || {};
//         if (fullname !== undefined && (typeof fullname !== "string" || !fullname.trim())) {
//             return res.status(400).json({ message: "Enter a valid full name.", success: false });
//         }
//         if (phoneNumber !== undefined && (typeof phoneNumber !== "string" || !phoneNumber.trim())) {
//             return res.status(400).json({ message: "Enter a valid phone number.", success: false });
//         }
//         if (bio !== undefined && typeof bio !== "string") {
//             return res.status(400).json({ message: "About you must be text.", success: false });
//         }
//         if (skills !== undefined && typeof skills !== "string") {
//             return res.status(400).json({ message: "Skills must be a comma-separated list.", success: false });
//         }
//         if (email !== undefined) {
//             if (typeof email !== "string" || email.trim().toLowerCase() !== user.email.trim().toLowerCase()) {
//                 return res.status(400).json({
//                     message: "Email changes require verification and are not available in profile settings.",
//                     success: false,
//                 });
//             }
//         }

//         if (fullname !== undefined) user.fullname = fullname.trim();
//         if (phoneNumber !== undefined) user.phoneNumber = phoneNumber.trim();
//         if (bio !== undefined) user.profile.bio = bio.trim();
//         if (skills !== undefined) user.profile.skills = skills.split(",").map((skill) => skill.trim()).filter(Boolean);
//         await user.save();

//         return res.status(200).json({
//             message:"Profile updated successfully.",
//             user: {
//                 _id: user._id,
//                 fullname: user.fullname,
//                 email: user.email,
//                 phoneNumber: user.phoneNumber,
//                 role: user.role,
//                 profile: user.profile
//             },
//             success:true
//         })
//     } catch (error) {
//         console.error("Error updating user profile:", error);
//         return res.status(error.statusCode || 500).json({
//             message: error.statusCode ? error.message : "Failed to update profile. Please try again.",
//             success: false
//         });
//     }
// }

// Is function mein existing email verification restriction aur profile update response preserve kiya gaya hai. Resume/photo upload ke separate controllers ko change nahi karna hai.

export const updateProfile = async (req, res) => {
    try {
        console.log(
            "Education schema:",
            User.schema.path("profile.education.degree")
        );

        console.log(
            "Experience schema:",
            User.schema.path("profile.experienceYears")
        );

        console.log(
            "Location schema:",
            User.schema.path("profile.location")
        );
        const user = await User.findById(req.id);

        if (!user) {
            return res.status(400).json({
                message: "User not found.",
                success: false
            });
        }

        const {
            fullname,
            email,
            phoneNumber,
            bio,
            skills,
            education,
            experienceYears,
            location,
            preferences
        } = req.body || {};

        // Basic Validation
        if (
            fullname !== undefined &&
            (typeof fullname !== "string" || !fullname.trim())
        ) {
            return res.status(400).json({
                message: "Enter a valid full name.",
                success: false
            });
        }

        if (
            phoneNumber !== undefined &&
            (typeof phoneNumber !== "string" || !phoneNumber.trim())
        ) {
            return res.status(400).json({
                message: "Enter a valid phone number.",
                success: false
            });
        }

        if (bio !== undefined && typeof bio !== "string") {
            return res.status(400).json({
                message: "About you must be text.",
                success: false
            });
        }

        if (skills !== undefined && typeof skills !== "string") {
            return res.status(400).json({
                message: "Skills must be a comma-separated list.",
                success: false
            });
        }

        // Email Validation
        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                email.trim().toLowerCase() !== user.email.trim().toLowerCase()
            ) {
                return res.status(400).json({
                    message: "Email changes require verification.",
                    success: false
                });
            }
        }

        // Education Validation
        if (education !== undefined) {
            if (
                !education ||
                typeof education !== "object" ||
                Array.isArray(education)
            ) {
                return res.status(400).json({
                    message: "Invalid education details.",
                    success: false
                });
            }

            const {
                degree = "",
                branch = "",
                graduationYear = null
            } = education;

            if (
                typeof degree !== "string" ||
                typeof branch !== "string"
            ) {
                return res.status(400).json({
                    message: "Degree and branch must be text.",
                    success: false
                });
            }

            const year = graduationYear === "" ? null : graduationYear;

            if (
                year !== null &&
                (!Number.isInteger(Number(year)) ||
                    Number(year) < 1950 ||
                    Number(year) > 2100)
            ) {
                return res.status(400).json({
                    message: "Enter a valid graduation year.",
                    success: false
                });
            }

            user.profile.education = {
                degree: degree.trim(),
                branch: branch.trim(),
                graduationYear: year === null ? null : Number(year)
            };
        }

        // Experience Validation
        if (experienceYears !== undefined) {
            const years = Number(experienceYears);

            if (
                !Number.isFinite(years) ||
                years < 0 ||
                years > 60
            ) {
                return res.status(400).json({
                    message: "Enter valid experience in years.",
                    success: false
                });
            }

            user.profile.experienceYears = years;
        }

        // Location Validation
        if (location !== undefined) {
            if (typeof location !== "string") {
                return res.status(400).json({
                    message: "Location must be text.",
                    success: false
                });
            }

            user.profile.location = location.trim();
        }

        // Job Preferences Validation
        if (preferences !== undefined) {
            const allowedJobTypes = [
                "full-time",
                "part-time",
                "contract",
                "internship"
            ];

            if (
                !preferences ||
                typeof preferences !== "object" ||
                Array.isArray(preferences)
            ) {
                return res.status(400).json({
                    message: "Invalid job preferences.",
                    success: false
                });
            }

            const jobType = preferences.jobType;
            const minSalary = Number(preferences.minSalary);

            if (!allowedJobTypes.includes(jobType)) {
                return res.status(400).json({
                    message: "Select a valid job type.",
                    success: false
                });
            }

            if (
                !Number.isFinite(minSalary) ||
                minSalary < 0
            ) {
                return res.status(400).json({
                    message: "Enter a valid minimum salary.",
                    success: false
                });
            }

            user.profile.preferences = {
                jobType,
                minSalary
            };
        }

        // Update Existing Profile Fields
        if (fullname !== undefined) {
            user.fullname = fullname.trim();
        }

        if (phoneNumber !== undefined) {
            user.phoneNumber = phoneNumber.trim();
        }

        if (bio !== undefined) {
            user.profile.bio = bio.trim();
        }

        if (skills !== undefined) {
            user.profile.skills = skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean);
        }

        // Save Updated Profile
        await user.save();

        return res.status(200).json({
            message: "Profile updated successfully.",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                profile: user.profile
            },
            success: true
        });

    } catch (error) {
        console.error("Error updating user profile:", error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : "Failed to update profile. Please try again.",
            success: false
        });
    }
};


async function uploadProfileAsset(req, res, assetType) {
    let uploadedAsset;
    let oldPublicId;
    const resourceType = assetType === "resume" ? "raw" : "image";
    try {
        const buffer = req.body;
        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
            return res.status(400).json({ message: "Choose a file to upload.", success: false });
        }

        const valid = assetType === "resume"
            ? isValidPdfUpload({ buffer })
            : isValidImageUpload({ buffer });
        if (!valid) {
            return res.status(400).json({
                message: assetType === "resume"
                    ? "Resume must be a valid PDF file."
                    : "Profile photo must be a valid JPG, PNG, or WEBP image.",
                success: false,
            });
        }

        const user = await User.findById(req.id);
        if (!user) return res.status(404).json({ message: "User not found.", success: false });
        oldPublicId = assetType === "resume" ? user.profile.resumePublicId : user.profile.profilePhotoPublicId;

        try {
            uploadedAsset = assetType === "resume"
                ? await uploadPdfBuffer(buffer, "hirenza/resumes")
                : await uploadImageBuffer(buffer, "hirenza/profile-photos", [
                    { width: 512, height: 512, crop: "fill", gravity: "face" },
                    { quality: "auto", fetch_format: "auto" },
                ]);
        } catch (error) {
            console.error(`Cloudinary ${assetType} upload failed:`, error);
            return res.status(502).json({
                message: "Cloudinary upload failed. Check the Cloudinary configuration and try again.",
                success: false,
            });
        }

        if (assetType === "resume") {
            user.profile.resume = uploadedAsset.secureUrl;
            user.profile.resumePublicId = uploadedAsset.publicId;
            const encodedName = req.get("x-file-name") || "resume.pdf";
            let originalName = encodedName;
            try {
                originalName = decodeURIComponent(encodedName);
            } catch {
                originalName = "resume.pdf";
            }
            user.profile.resumeOriginalName = originalName
                .replace(/\\/g, "/")
                .split("/")
                .pop()
                .replace(/[^\w.-]/g, "_")
                .slice(0, 255);
        } else {
            user.profile.profilePhoto = uploadedAsset.secureUrl;
            user.profile.profilePhotoPublicId = uploadedAsset.publicId;
        }

        try {
            await user.save();
        } catch (error) {
            try {
                await deleteCloudinaryAsset(uploadedAsset.publicId, resourceType);
            } catch (cleanupError) {
                console.error("Unable to clean up an uncommitted Cloudinary profile upload:", cleanupError);
            }
            throw error;
        }

        if (oldPublicId && oldPublicId !== uploadedAsset.publicId) {
            try {
                await deleteCloudinaryAsset(oldPublicId, resourceType);
            } catch (cleanupError) {
                console.error("Unable to remove the replaced Cloudinary profile asset:", cleanupError);
            }
        }

        return res.status(200).json({
            message: assetType === "resume" ? "Resume uploaded successfully." : "Profile photo updated successfully.",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                profile: user.profile,
            },
            success: true,
        });
    } catch (error) {
        console.error(`Error saving profile ${assetType}:`, error);
        return res.status(500).json({ message: `Failed to save profile ${assetType}.`, success: false });
    }
}

export const uploadProfilePhoto = (req, res) => uploadProfileAsset(req, res, "photo");
export const uploadProfileResume = (req, res) => uploadProfileAsset(req, res, "resume");