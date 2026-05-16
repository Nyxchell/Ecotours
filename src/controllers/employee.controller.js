import EmployeeService from "../services/employee.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
    ConflictError,
    NotFoundError,
    DependencyError,
} from "../utils/errorTypes.util.js";

export class EmployeeController {
    create = async (req, res, next) => {
        try {
            const employee = await EmployeeService.create(req.body);

            const response = buildResponse(
                201,
                "Empleado creado exitosamente",
                employee
            );

            res.status(201).json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof ConflictError) {
                response = buildResponse(409, error.message);
            } else {
                response = buildResponse(500, "Error al crear el empleado");
            }
            res.status(response.status).json(response);
        }
    };

    findAll = async (req, res, next) => {
        try {
            const request = req.query;
            const { employees, meta } = await EmployeeService.findAll(request);

            const response = buildResponse(
                200,
                "Empleados obtenidos exitosamente",
                employees,
                meta
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al obtener los empleados");
            }
            res.status(response.status).json(response);
        }
    };

    findOne = async (req, res, next) => {
        try {
            const employee = await EmployeeService.findById(req.params.id);

            const response = buildResponse(
                200,
                "Empleado obtenido exitosamente",
                employee
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al obtener el empleado");
            }
            res.status(response.status).json(response);
        }
    };

    update = async (req, res, next) => {
        try {
            const employee = await EmployeeService.update(req.params.id, req.body);

            const response = buildResponse(
                200,
                "Empleado actualizado exitosamente",
                employee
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
                response = buildResponse(500, "Error al actualizar el empleado");
            }
            res.status(response.status).json(response);
        }
    };

    delete = async (req, res, next) => {
        try {
            const employee = await EmployeeService.delete(req.params.id);

            const response = buildResponse(
                200,
                "Empleado eliminado exitosamente",
                employee
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al eliminar el empleado");
            }
            res.status(response.status).json(response);
        }
    };

    createUser = async (req, res, next) => {
        try {
            const employee = await EmployeeService.createUser(
                req.params.id,
                req.body.password
            );

            const response = buildResponse(
                201,
                "Usuario creado exitosamente para el empleado",
                employee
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
            const user = await EmployeeService.updateUser(
                req.params.id,
                req.body.password
            );

            const response = buildResponse(
                200,
                "Usuario actualizado exitosamente",
                user
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al actualizar el usuario");
            }
            res.status(response.status).json(response);
        }
    };

    deleteUser = async (req, res, next) => {
        try {
            await EmployeeService.deleteUser(req.params.id);

            const response = buildResponse(200, "Usuario eliminado exitosamente");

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

    assignRoles = async (req, res, next) => {
        try {
            const employee = await EmployeeService.assignRoles(
                req.params.id,
                req.body.roles
            );

            const response = buildResponse(
                200,
                "Roles asignados exitosamente",
                employee
            );

            res.json(response);
        } catch (error) {
            console.log(error);
            let response;
            if (error instanceof NotFoundError) {
                response = buildResponse(404, error.message);
            } else {
                response = buildResponse(500, "Error al asignar los roles");
            }
            res.status(response.status).json(response);
        }
    };
}
