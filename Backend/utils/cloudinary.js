import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

function configureCloudinary() {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
        throw new Error("Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.");
    }

    cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
        secure: true,
    });

    return cloudinary;
}

function uploadBuffer(buffer, options) {
    const client = configureCloudinary();
    return new Promise((resolve, reject) => {
        const stream = client.uploader.upload_stream(options, (error, result) => {
            if (error) return reject(error);
            if (!result?.secure_url || !result.public_id) {
                return reject(new Error("Cloudinary did not return the uploaded asset details."));
            }
            resolve({ secureUrl: result.secure_url, publicId: result.public_id });
        });
        stream.end(buffer);
    });
}

export function isValidImageUpload(file) {
    if (!file?.buffer) return false;
    const bytes = file.buffer;
    const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isWebp = bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";

    return isJpeg || isPng || isWebp;
}

export function isValidPdfUpload(file) {
    return file?.buffer?.length >= 5
        && file.buffer.toString("ascii", 0, 5) === "%PDF-";
}

export function uploadImageBuffer(buffer, folder, transformation) {
    return uploadBuffer(buffer, {
        folder,
        resource_type: "image",
        transformation,
    });
}

export function uploadPdfBuffer(buffer, folder) {
    return uploadBuffer(buffer, {
        folder,
        resource_type: "raw",
        public_id: `${randomUUID()}.pdf`,
    });
}

export async function deleteCloudinaryAsset(publicId, resourceType = "image") {
    if (!publicId) return;
    const client = configureCloudinary();
    const result = await client.uploader.destroy(publicId, {
        resource_type: resourceType,
        invalidate: true,
    });
    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error(`Cloudinary asset deletion failed: ${result.result || "unknown result"}.`);
    }
}
