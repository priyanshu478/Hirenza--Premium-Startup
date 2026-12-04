import Company  from "../models/company.model.js";
import mongoose from "mongoose";
import { deleteCloudinaryAsset, isValidImageUpload, uploadImageBuffer } from "../utils/cloudinary.js";

export const registerCompany = async (req, res) => {
    try {
        const { companyName } = req.body;
        if (!companyName) {
            return res.status(400).json({
                message: "Company name is required.",
                success: false
            });
        }
        let company = await Company.findOne({ companyName });
        if (company) {
            return res.status(400).json({
                message: "You can't register same company.",
                success: false
            })
        };
        company = await Company.create({
            companyName,
            userId: req.id
        });

        return res.status(201).json({
            message: "Company registered successfully.",
            company,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
export const getCompany = async (req, res) => {
    try {
        const userId = req.id; // logged in user id
        const companies = await Company.find({ userId });
        if (!companies) {
            return res.status(404).json({
                message: "Companies not found.",
                success: false
            })
        }
        return res.status(200).json({
            companies,
            success:true
        })
    } catch (error) {
        console.log(error);
    }
}
// get company by id
export const getCompanyById = async (req, res) => {
    try {
        const companyId = req.params.id;
        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({ message: "Invalid company ID.", success: false });
        }
        const company = await Company.findOne({ _id: companyId, userId: req.id });
        if (!company) {
            return res.status(404).json({
                message: "Company not found.",
                success: false
            })
        }
        return res.status(200).json({
            company,
            success: true
        })
    } catch (error) {
        console.log(error);
    }
}
export const updateCompany = async (req, res) => {
    try {
        const { companyName, description, website, location } = req.body;
        const companyId = req.params.id;
        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({ message: "Invalid company ID.", success: false });
        }
        const company = await Company.findOne({ _id: companyId, userId: req.id });
        if (!company) {
            return res.status(404).json({
                message: "Company not found.",
                success: false
            })
        }
        if (companyName !== undefined) company.companyName = companyName.trim();
        if (description !== undefined) company.description = description.trim();
        if (website !== undefined) company.website = website.trim();
        if (location !== undefined) company.location = location.trim();
        await company.save();
        return res.status(200).json({
            message:"Company information updated.",
            company,
            success:true
        })

    } catch (error) {
        console.error("Error updating company:", error);
        return res.status(500).json({
            message: "Failed to update company information.",
            success: false
        });
    }
}

export const uploadCompanyLogo = async (req, res) => {
    let uploadedLogo;
    try {
        const buffer = req.body;
        if (!Buffer.isBuffer(buffer) || buffer.length === 0 || !isValidImageUpload({ buffer })) {
            return res.status(400).json({
                message: "Company logo must be a valid JPG, PNG, or WEBP image.",
                success: false,
            });
        }

        const companyId = req.params.id;
        if (!mongoose.isValidObjectId(companyId)) {
            return res.status(400).json({ message: "Invalid company ID.", success: false });
        }
        const company = await Company.findOne({ _id: companyId, userId: req.id });
        if (!company) return res.status(404).json({ message: "Company not found.", success: false });
        const oldLogoPublicId = company.logoPublicId;

        try {
            uploadedLogo = await uploadImageBuffer(buffer, "hirenza/company-logos", [
                { width: 512, height: 512, crop: "limit" },
                { quality: "auto", fetch_format: "auto" },
            ]);
        } catch (error) {
            console.error("Cloudinary company logo upload failed:", error);
            return res.status(502).json({
                message: "Cloudinary upload failed. Check the Cloudinary configuration and try again.",
                success: false,
            });
        }

        company.logo = uploadedLogo.secureUrl;
        company.logoPublicId = uploadedLogo.publicId;
        try {
            await company.save();
        } catch (error) {
            try {
                await deleteCloudinaryAsset(uploadedLogo.publicId);
            } catch (cleanupError) {
                console.error("Unable to clean up an uncommitted Cloudinary company logo:", cleanupError);
            }
            throw error;
        }

        if (oldLogoPublicId && oldLogoPublicId !== uploadedLogo.publicId) {
            try {
                await deleteCloudinaryAsset(oldLogoPublicId);
            } catch (cleanupError) {
                console.error("Unable to remove the replaced Cloudinary company logo:", cleanupError);
            }
        }
        return res.status(200).json({
            message: "Company logo updated successfully.",
            company,
            success: true,
        });
    } catch (error) {
        console.error("Error uploading company logo:", error);
        return res.status(500).json({ message: "Failed to upload company logo.", success: false });
    }
}