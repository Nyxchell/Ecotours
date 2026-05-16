import serviceService from "../services/service.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  DependencyError,
  NotFoundError,
} from "../utils/errorTypes.util.js";

export class ServiceController {
  async create(req, res, next) {
    try {
      const { body } = req;
      const service = await serviceService.create(body);

      const response = buildResponse(
        201,
        "Servicio creado exitosamente",
        service
      );
      res.status(response.status).json(response);
    } catch (error) {
      let response;

      if (error instanceof ConflictError) {
        response = buildResponse(409, error.message, null);
      } else if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message, null);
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
      const result = await serviceService.findAll({
        ...query,
        page: parseInt(query.page) || 1,
        limit: parseInt(query.limit) || 10,
      });

      const response = buildResponse(
        200,
        "Servicios obtenidos exitosamente",
        result.items,
        result.meta
      );
      res.status(response.status).json(response);
    } catch (error) {
      let response;
      response = buildResponse(500, "Internal server error", null);
      res.status(response.status).json(response);
      console.log(error);
    }
  }

  async findOne(req, res, next) {
    try {
      const { id } = req.params;
      const service = await serviceService.findById(id);

      const response = buildResponse(
        200,
        "Servicio obtenido exitosamente",
        service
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
      console.log(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { body } = req;

      const updatedService = await serviceService.update(id, body);

      const response = buildResponse(
        200,
        "Servicio actualizado exitosamente",
        updatedService
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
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
      await serviceService.delete(id);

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

export default new ServiceController();
