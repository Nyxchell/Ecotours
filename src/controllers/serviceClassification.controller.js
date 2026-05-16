import serviceClassificationService from "../services/serviceClassification.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  DependencyError,
  NotFoundError,
} from "../utils/errorTypes.util.js";

export class ServiceClassificationController {
  async create(req, res, next) {
    try {
      const { body } = req;
      const classification = await serviceClassificationService.create(body);

      let response;

      response = buildResponse(
        201,
        "Clasificación creada exitosamente",
        classification
      );

      res.status(response.status).json(response);
    } catch (error) {
      let response;

      if (error instanceof ConflictError) {
        response = buildResponse(409, error.message, null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }
      res.status(response.status).json(response);
      console.log(error);
    }
  }

  async findAll(req, res, next) {
    try {
      const { query } = req;
      const result = await serviceClassificationService.findAll({
        ...query,
        page: parseInt(query.page) || 1,
        limit: parseInt(query.limit) || 10,
      });

      const response = buildResponse(
        200,
        "Clasificaciones obtenidas exitosamente",
        result.items,
        result.meta
      );
      res.status(response.status).json(response);
    } catch (error) {
      let response;

      if (error instanceof ConflictError) {
        response = buildResponse(409, error.message, null);
      } else if (error instanceof DependencyError) {
        response = buildResponse(409, error.message, null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }
      res.status(response.status).json(response);
      console.log(error);
    }
  }

  async findOne(req, res, next) {
    try {
      const { id } = req.params;
      const classification = await serviceClassificationService.findById(id);

      const response = buildResponse(
        200,
        "Clasificación obtenida exitosamente",
        classification
      );

      res.status(response.status).json(response);
    } catch (error) {
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message, null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }
      res.status(response.status).json(response);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { body } = req;

      const updatedClassification = await serviceClassificationService.update(
        id,
        body
      );

      const response = buildResponse(
        200,
        "Clasificación actualizada exitosamente",
        updatedClassification
      );

      res.status(response.status).json(response);
    } catch (error) {
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message, null);
      } else if (error instanceof ConflictError) {
        response = buildResponse(409, error.message, null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }
      res.status(response.status).json(response);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      await serviceClassificationService.delete(id);

      res.status(204).end();
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message, null);
      } else if (error instanceof DependencyError) {
        response = buildResponse(409, error.message, null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }
      res.status(response.status).json(response);
    }
  }
}

export default new ServiceClassificationController();
