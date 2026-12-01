
import { removeUploadedFile } from "./upload.middleware.js";

const validate = (schema) => {
  return async (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
      file: req.file
    });

    if (!result.success) {
      if (req.file?.path) {
        await removeUploadedFile(req.file.path);
      }

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    req.validatedBody = result.data.body ?? req.body;
    req.validatedQuery = result.data.query ?? req.query;
    req.validatedParams = result.data.params ?? req.params;

    next();
  };
};

export default validate;
