import ServiceOptionAttributeService from "../services/serviceOptionAttribute.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  DependencyError,
  NotFoundError,
} from "../utils/errorTypes.util.js";

export class ServiceOptionAttributeController {
  async create(req, res, next) {
    try {
      const data = req.body;

      const serviceOptionAttribute = await ServiceOptionAttributeService.create(
        data
      );

      const response = buildResponse(
        201,
        "Servicio creado exitosamente",
        serviceOptionAttribute
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof ConflictError) {
        response = buildResponse(
          409,
          "Ya existe otro atributo con este nombre"
        );
      } else {
        response = buildResponse(500, "Error interno del servidor");
      }
      res.status(response.status).json(response);
    }
  }

  async findAll(req, res, next) {
    try {
      const query = req.query;
      const { data, meta } = await ServiceOptionAttributeService.findAll(query);

      const response = buildResponse(
        200,
        "Servicios encontrados exitosamente",
        data,
        meta
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, "No se encontraron servicios");
      } else {
        response = buildResponse(500, "Error interno del servidor");
      }
      res.status(response.status).json(response);
    }
  }

  async findOne(req, res, next) {
    try {
      const id = req.params.id;
      const serviceOptionAttribute =
        await ServiceOptionAttributeService.findById(id);
      const response = buildResponse(
        200,
        "Servicio encontrado exitosamente",
        serviceOptionAttribute
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, "No se encontró el servicio");
      } else {
        response = buildResponse(500, "Error interno del servidor");
      }
      res.status(response.status).json(response);
    }
  }

  async update(req, res, next) {
    try {
      const id = req.params.id;
      const data = req.body;
      const serviceOptionAttribute = await ServiceOptionAttributeService.update(
        id,
        data
      );
      const response = buildResponse(
        200,
        "Servicio actualizado exitosamente",
        serviceOptionAttribute
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, "No se encontró el servicio");
      } else if (error instanceof ConflictError) {
        response = buildResponse(409, "Ya existe otro atributo con este nombre");
      } else {
        response = buildResponse(500, "Error interno del servidor");
      }
      res.status(response.status).json(response);
    }
  }

  async delete(req, res, next) {
    try {
      const id = req.params.id;
      const serviceOptionAttribute = await ServiceOptionAttributeService.delete(
        id
      );
      const response = buildResponse(
        200,
        "Servicio eliminado exitosamente",
        serviceOptionAttribute
      );
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, "No se encontró el servicio");
      } else {
        response = buildResponse(500, "Error interno del servidor");
      }
      res.status(response.status).json(response);
    }
  }
}

export default new ServiceOptionAttributeController();
