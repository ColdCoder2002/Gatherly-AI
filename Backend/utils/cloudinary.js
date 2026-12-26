import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Multer keeps the file in memory, so the buffer is streamed straight to
// Cloudinary without ever touching the server's disk.
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "gatherly/events", transformation: [{ width: 1600, crop: "limit", quality: "auto" }] },
            (error, result) => {
                if (error) return reject(error)
                resolve({ url: result.secure_url, publicId: result.public_id })
            }
        )
        stream.end(buffer)
    })
}

// A leftover image is harmless, so a failed cleanup is logged and ignored.
export const deleteFromCloudinary = async (publicId) => {
    if (!publicId) return
    try {
        await cloudinary.uploader.destroy(publicId)
    } catch (error) {
        console.error(`Image cleanup failed: ${error.message}`)
    }
}

export default uploadToCloudinary
