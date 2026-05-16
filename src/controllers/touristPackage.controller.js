import TouristPackageService from "../services/touristPackage.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
  ConflictError,
  DependencyError,
  NotFoundError,
} from "../utils/errorTypes.util.js";

export class TouristPackageController {
  async create(req, res, next) {
    try {
      const { body } = req;

      const touristPackage = await TouristPackageService.create(body);

      const response = buildResponse(
        201,
        "Paquete turístico creado exitosamente",
        touristPackage
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof ConflictError) {
        response = buildResponse(
          409,
          "Ya existe otro paquete turístico con este nombre",
          null
        );
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async findAll(req, res, next) {
    try {
      const { query } = req;

      const { meta, data } = await TouristPackageService.findAll(query);

      const response = buildResponse(
        200,
        "Paquetes turísticos obtenidos exitosamente",
        data,
        meta
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      const response = buildResponse(500, "Internal server error", null);

      res.status(response.status).json(response);
    }
  }

  async findById(req, res, next) {
    try {
      const { params } = req;

      const touristPackage = await TouristPackageService.findById(params.id);

      const response = buildResponse(
        200,
        "Paquete turístico obtenido exitosamente",
        touristPackage
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      const response = buildResponse(500, "Internal server error", null);

      res.status(response.status).json(response);
    }
  }

  async update(req, res, next) {
    try {
      const { params, body } = req;

      const touristPackage = await TouristPackageService.update(
        params.id,
        body
      );

      const response = buildResponse(
        200,
        "Paquete turístico actualizado exitosamente",
        touristPackage
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, "Paquete turístico no encontrado", null);
      } else if (error instanceof ConflictError) {
        response = buildResponse(
          409,
          "Ya existe otro paquete turístico con este nombre",
          null
        );
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async delete(req, res, next) {
    try {
      const { params } = req;

      const touristPackage = await TouristPackageService.delete(params.id);

      const response = buildResponse(
        200,
        "Paquete turístico eliminado exitosamente",
        touristPackage
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, "Paquete turístico no encontrado", null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async addService(req, res, next) {
    try {
      const { params, body } = req;

      const touristPackage = await TouristPackageService.addService(
        Number(params.id),
        Number(body.service_id)
      );

      const response = buildResponse(
        201,
        "Servicio agregado al paquete turístico exitosamente",
        touristPackage
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(
          404,
          "Paquete turístico o servicio no encontrado",
          null
        );
      } else if (error instanceof ConflictError) {
        response = buildResponse(
          409,
          "Este servicio ya se encuentra en el paquete turístico",
          null
        );
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async removeService(req, res, next) {
    try {
      const { params, body } = req;

      const touristPackage = await TouristPackageService.removeService(
        Number(params.id),
        Number(body.service_id)
      );

      const response = buildResponse(
        200,
        "Servicio eliminado del paquete turístico exitosamente",
        touristPackage
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(
          404,
          "Paquete turístico o servicio no encontrado",
          null
        );
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async findImage(req, res, next) {
    try {
      const { params } = req;

      const image = await TouristPackageService.findImage(
        params.id,
        params.imageUid
      );

      res.set("Content-Type", image.type);
      res.status(200).send(image.image);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(
          404,
          "Imagen o paquete turístico no encontrado",
          null
        );
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async addImage(req, res, next) {
    try {
      const { params, files } = req;

      const image = await TouristPackageService.addImage(
        params.id,
        files.image
      );

      const response = buildResponse(
        201,
        "Imagen agregada exitosamente",
        image
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(404, "Paquete turístico no encontrado", null);
      } else if (error instanceof FileSaveError) {
        response = buildResponse(400, "Error al guardar la imagen", null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }

  async removeImage(req, res, next) {
    try {
      const { params } = req;

      const image = await TouristPackageService.removeImage(
        params.id,
        params.imageUid
      );

      const response = buildResponse(
        200,
        "Imagen eliminada exitosamente",
        image
      );

      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      let response;

      if (error instanceof NotFoundError) {
        response = buildResponse(
          404,
          "Paquete turístico o imagen no encontrado",
          null
        );
      } else if (error instanceof FileSaveError) {
        response = buildResponse(400, "Error al guardar la imagen", null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      res.status(response.status).json(response);
    }
  }
}

export default TouristPackageController;
