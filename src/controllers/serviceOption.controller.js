import ServiceOptionService from "../services/serviceOption.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  DependencyError,
  NotFoundError,
} from "../utils/errorTypes.util.js";

export class ServiceOptionController {
  async create(req, res, next) {
    try {
      const { body } = req;
      const serviceOption = await ServiceOptionService.create(body);
      let response;
      response = buildResponse(
        201,
        "Opción de servicio creada exitosamente",
        serviceOption
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof ConflictError) {
        response = buildResponse(409, error.message);
      } else if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async findAll(req, res, next) {
    try {
      const { query } = req;
      const { meta, serviceOptions } = await ServiceOptionService.findAll(
        query
      );
      let response;
      response = buildResponse(
        200,
        "Opciones de servicio obtenidas exitosamente",
        serviceOptions,
        meta
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async findById(req, res, next) {
    try {
      const { params } = req;
      const serviceOption = await ServiceOptionService.findById(params.id);
      let response;
      response = buildResponse(
        200,
        "Opción de servicio obtenida exitosamente",
        serviceOption
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async update(req, res, next) {
    try {
      const { params, body } = req;
      const serviceOption = await ServiceOptionService.update(params.id, body);
      let response;
      response = buildResponse(
        200,
        "Opción de servicio actualizada exitosamente",
        serviceOption
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else if (error instanceof ConflictError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async delete(req, res, next) {
    try {
      const { params } = req;
      const serviceOption = await ServiceOptionService.delete(params.id);
      let response;
      response = buildResponse(
        200,
        "Opción de servicio eliminada exitosamente",
        serviceOption
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else if (error instanceof DependencyError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async addAttribute(req, res, next) {
    try {
      const { params, body } = req;
      const attributeValue = await ServiceOptionService.addAttribute(
        params.id,
        params.attribute_id,
        body
      );
      let response;
      response = buildResponse(
        201,
        "Atributo agregado exitosamente",
        attributeValue
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else if (error instanceof ConflictError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async updateAttribute(req, res, next) {
    try {
      const { params, body } = req;
      const attributeValue = await ServiceOptionService.updateAttribute(
        params.id,
        params.attribute_id,
        body
      );
      let response;
      response = buildResponse(
        200,
        "Atributo actualizado exitosamente",
        attributeValue
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async deleteAttribute(req, res, next) {
    try {
      const { params } = req;
      await ServiceOptionService.deleteAttribute(
        params.id,
        params.attribute_id
      );
      let response;
      response = buildResponse(200, "Atributo eliminado exitosamente");
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }

  async getPriceHistory(req, res, next) {
    try {
      const { params } = req;
      const priceHistory = await ServiceOptionService.getPriceHistory(params.id);
      let response;
      response = buildResponse(
        200,
        "Historial de precios obtenido exitosamente",
        priceHistory
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Internal server error");
      }

      res.status(response.status).json(response);
    }
  }
}

export default new ServiceOptionController();
