import ApiError from "../utils/ApiError.js";

const validate = (schema) => (req, res, next) => {
    try {
        req.body = schema.parse(req.body);
        next()
    } catch (error) {
        const message = error.errors
            ?.map((e) => `${e.path.join(".")}: ${e.message}`)
            .join(", ")
        
        next(new ApiError(400, message || "Validation failed"))
    }
}

export default validate