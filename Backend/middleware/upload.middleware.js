import multer from "multer";
import ApiError from "../utils/ApiError.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
    storage: multer.memoryStorage(),
    // Serverless hosts reject request bodies above 4.5 MB, so stay below that.
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_TYPES.includes(file.mimetype)) {
            return cb(new ApiError(400, "Please upload a JPEG, PNG or WebP image"))
        }
        cb(null, true)
    }
})

export default upload
