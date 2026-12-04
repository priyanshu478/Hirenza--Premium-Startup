import jwt from "jsonwebtoken";

const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({
                message: "Unauthorized access. Please log in.",
                success: false,
            });
        }

        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        if(!decoded || !decoded.userId) {
            return res.status(401).json({
                message: "Unauthorized access. Invalid token.",
                success: false,
            });
        }

        req.id = decoded.userId;
        next();
    } catch (error) {
        console.error("Error in isAuthenticated middleware:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false,
        });
    }
};

export default isAuthenticated;