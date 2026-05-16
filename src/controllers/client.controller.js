import ClientService from "../services/client.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
    ConflictError,
    NotFoundError,
    DependencyError,
} from "../utils/errorTypes.util.js";

export class ClientController {
    create = async (req, res, next) => {
        try {
            const client = await ClientService.create(req.body);

            const response = buildResponse(
                201,
                "Cliente creado exitosamente",
                client
            );

            res.status(201).json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof ConflictError) {
                response = buildResponse(409, error.message);
            } else {
                response = buildResponse(500, "Internal server error");
            }
            res.status(response.status).json(response);
        }
    };

    findAll = async (req, res, next) => {
        try {
            const request = req.query;
            const { clients, meta } = await ClientService.findAll(request);

            const response = buildResponse(
                200,
                "Clientes obtenidos exitosamente",
                clients,
                meta
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al obtener los clientes");
            }
            res.status(response.status).json(response);
        }
    };

    findOne = async (req, res, next) => {
        try {
            const client = await ClientService.findById(req.params.id);

            const response = buildResponse(
                200,
                "Cliente obtenido exitosamente",
                client
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al obtener el cliente");
            }
            res.status(response.status).json(response);
        }
    };

    update = async (req, res, next) => {
        try {
            const client = await ClientService.update(req.params.id, req.body);

            const response = buildResponse(
                200,
                "Cliente actualizado exitosamente",
                client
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
                response = buildResponse(500, "Error al actualizar el cliente");
            }
            res.status(response.status).json(response);
        }
    };

    delete = async (req, res, next) => {
        try {
            const client = await ClientService.delete(req.params.id);

            const response = buildResponse(
                200,
                "Cliente eliminado exitosamente",
                client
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
                response = buildResponse(500, "Error al eliminar el cliente");
            }
            res.status(response.status).json(response);
        }
    };

    createUser = async (req, res, next) => {
        try {
            const user = await ClientService.createUser(req.params.id, req.body.password);

            const response = buildResponse(
                201,
                "Usuario del cliente creado exitosamente",
                user
            );

            res.status(201).json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else if (error instanceof ConflictError) {
                response = buildResponse(409, error.message);
            } else {
                response = buildResponse(500, "Error al crear el usuario");
            }
            res.status(response.status).json(response);
        }
    };

    updateUser = async (req, res, next) => {
        try {
            const user = await ClientService.updateUser(req.params.id, req.body.password);

            const response = buildResponse(
                200,
                "Usuario del cliente actualizado exitosamente",
                user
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
                response = buildResponse(500, "Error al actualizar el usuario");
            }
            res.status(response.status).json(response);
        }
    };

    deleteUser = async (req, res, next) => {
        try {
            const user = await ClientService.deleteUser(req.params.id);

            const response = buildResponse(
                200,
                "Usuario del cliente eliminado exitosamente",
                user
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al eliminar el usuario");
            }
            res.status(response.status).json(response);
        }
    };
}
