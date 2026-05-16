import ProviderService from "../services/provider.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  NotFoundError,
  DependencyError,
} from "../utils/errorTypes.util.js";

export class ProviderController {
  create = async (req, res, next) => {
    try {
      const provider = await ProviderService.create(req.body);

      const response = buildResponse(
        201,
        "Proveedor creado exitosamente",
        provider
      );

      res.status(201).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof ConflictError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Error al crear el proveedor");
      }
      res.status(response.status).json(response);
    }
  };

  findAll = async (req, res, next) => {
    try {
      const request = req.query;
      const { providers, meta } = await ProviderService.findAll(request);

      const response = buildResponse(
        200,
        "Proveedores obtenidos exitosamente",
        providers,
        meta
      );

      res.json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Error al obtener los proveedores");
      }
      res.status(response.status).json(response);
    }
  };

  findOne = async (req, res, next) => {
    try {
      const provider = await ProviderService.findById(req.params.id);

      const response = buildResponse(
        200,
        "Proveedor obtenido exitosamente",
        provider
      );

      res.json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Error al obtener el proveedor");
      }
      res.status(response.status).json(response);
    }
  };

  update = async (req, res, next) => {
    try {
      const provider = await ProviderService.update(req.params.id, req.body);

      const response = buildResponse(
        200,
        "Proveedor actualizado exitosamente",
        provider
      );

      res.json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else if (error instanceof ConflictError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Error al actualizar el proveedor");
      }
      res.status(response.status).json(response);
    }
  };

  delete = async (req, res, next) => {
    try {
      const provider = await ProviderService.delete(req.params.id);

      const response = buildResponse(
        200,
        "Proveedor eliminado exitosamente",
        provider
      );

      res.json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else if (error instanceof DependencyError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Error al eliminar el proveedor");
      }
      res.status(response.status).json(response);
    }
  };
}
