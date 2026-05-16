import RoleService from "../services/role.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  NotFoundError,
  DependencyError,
} from "../utils/errorTypes.util.js";

export class RoleController {
  create = async (req, res, next) => {
    try {
      const role = await RoleService.create(req.body);

      const response = buildResponse(
        201,
        "Rol creado exitosamente",
        role
      );

      res.status(201).json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof ConflictError) {
        response = buildResponse(409, error.message);
      } else {
        response = buildResponse(500, "Error al crear el rol");
      }
      res.status(response.status).json(response);
    }
  };

  findAll = async (req, res, next) => {
    try {
      const request = req.query;
      const { roles, meta } = await RoleService.findAll(request);

      const response = buildResponse(
        200,
        "Roles obtenidos exitosamente",
        roles,
        meta
      );

      res.json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Error al obtener los roles");
      }
      res.status(response.status).json(response);
    }
  };

  findOne = async (req, res, next) => {
    try {
      const role = await RoleService.findById(req.params.id);

      const response = buildResponse(
        200,
        "Rol obtenido exitosamente",
        role
      );

      res.json(response);
    } catch (error) {
      console.log(error);
      let response;
      if (error instanceof NotFoundError) {
        response = buildResponse(404, error.message);
      } else {
        response = buildResponse(500, "Error al obtener el rol");
      }
      res.status(response.status).json(response);
    }
  };

  update = async (req, res, next) => {
    try {
      const role = await RoleService.update(req.params.id, req.body);

      const response = buildResponse(
        200,
        "Rol actualizado exitosamente",
        role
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
        response = buildResponse(500, "Error al actualizar el rol");
      }
      res.status(response.status).json(response);
    }
  };

  delete = async (req, res, next) => {
    try {
      const role = await RoleService.delete(req.params.id);

      const response = buildResponse(
        200,
        "Rol eliminado exitosamente",
        role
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
        response = buildResponse(500, "Error al eliminar el rol");
      }
      res.status(response.status).json(response);
    }
  };
}
