
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { promises as fs } from "node:fs";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are missing");
}

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
});

const uploadImage = async (filePath: string) => {
    if (!filePath) {
        return null;
    }

    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: "ShopSphere",
            use_filename: true,
            unique_filename: false,
            resource_type: "image",
        });

        return result.secure_url;

    } catch (error) {
        console.error("Cloudinary upload error:", error);
        return null;

    } finally {
        try {
            await fs.unlink(filePath);
        } catch (error) {
            console.error("Temporary file cleanup error:", error);
        }
    }
};

export default uploadImage;
