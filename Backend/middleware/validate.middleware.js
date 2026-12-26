import ApiError from "../utils/ApiError.js";

// Validates req.body against a Zod schema and replaces it with the parsed value,
// so controllers only ever see clean, correctly typed data.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => [issue.path.join("."), issue.message].filter(Boolean).join(": "))
      .join(", ");

    return next(new ApiError(400, message || "Validation failed"));
  }

  req.body = result.data;
  next();
};

export default validate;
