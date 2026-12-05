import User from "../models/user.model.js";

function requireRole(role) {
    return async (req, res, next) => {
        try {
            const user = await User.findById(req.id).select("role");
            if (!user) {
                return res.status(401).json({ message: "Account not found. Please sign in again.", success: false });
            }
            if (user.role !== role) {
                return res.status(403).json({ message: "You are not allowed to perform this action.", success: false });
            }
            return next();
        } catch (error) {
            console.error(`Unable to verify ${role} access:`, error);
            return res.status(500).json({ message: "Unable to verify account permissions.", success: false });
        }
    };
}

export const requireRecruiter = requireRole("recruiter");
export const requireStudent = requireRole("student");
