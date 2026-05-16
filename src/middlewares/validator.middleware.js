import { z } from "zod";
import { buildResponse } from "../utils/response.util.js";

export const ValidatorMiddleware = (schema) => {
  return async (req, res, next) => {
    try {
      let schemaResult = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
        files: req.files,
      });
      if ("body" in schemaResult) req.body = schemaResult.body;
      next();
    } catch (error) {
      console.log(error);
      let status;
      let response;

      if (error instanceof z.ZodError) {
        status = 400;
        response = buildResponse(status, error.message.message, error.issues);
      } else {
        status = 500;
        response = buildResponse(status, "Internal server error while validating input");
      }

      return res.status(status).json(response);
    }
  };
};
