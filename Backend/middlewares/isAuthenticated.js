import jwt from "jsonwebtoken";

const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
const authCookieOptions = {
    httpOnly: true,
    sameSite: isProduction ? "none" : "strict",
    secure: isProduction,
    path: "/",
};

const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            return res.status(401).json({
                message: "Unauthorized access. Please log in.",
                success: false,
            });
        }

        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        if (!decoded || typeof decoded.userId !== "string") {
            return res.status(401).json({
                message: "Unauthorized access. Invalid token.",
                success: false,
            });
        }

        req.id = decoded.userId;
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
            res.clearCookie("token", authCookieOptions);
            return res.status(401).json({
                message: error instanceof jwt.TokenExpiredError
                    ? "Your session has expired. Please sign in again."
                    : "Unauthorized access. Please sign in again.",
                success: false,
            });
        }
        console.error("Error in isAuthenticated middleware:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false,
        });
    }
};

export default isAuthenticated;