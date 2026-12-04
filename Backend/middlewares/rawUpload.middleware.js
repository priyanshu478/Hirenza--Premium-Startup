import express from "express";

export function rawUpload(limit) {
    const parseBody = express.raw({ type: "application/octet-stream", limit });
    return (req, res, next) => {
        parseBody(req, res, (error) => {
            if (!error) return next();
            if (error.type === "entity.too.large") {
                return res.status(413).json({ message: "The selected file exceeds the upload size limit.", success: false });
            }
            return res.status(400).json({ message: "Could not read the uploaded file.", success: false });
        });
    };
}
