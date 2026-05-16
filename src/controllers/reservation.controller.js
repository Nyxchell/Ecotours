import ReservationService from "../services/reservation.service.js";
import { buildResponse } from "../utils/response.util.js";
import {
    ConflictError,
    NotFoundError,
    DependencyError,
} from "../utils/errorTypes.util.js";

export class ReservationController {
    create = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const reservation = await ReservationService.create(req.body, user_id, permissions);
            const response = buildResponse(201, "Reserva creada exitosamente", reservation);
            res.status(201).json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    findAll = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const { reservations, meta } = await ReservationService.findAll(req.query, user_id, permissions);
            const response = buildResponse(200, "Reservas obtenidas exitosamente", reservations, meta);
            res.json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    findById = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const reservation = await ReservationService.findById(Number(req.params.id), user_id, permissions);
            const response = buildResponse(200, "Reserva obtenida exitosamente", reservation);
            res.json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    update = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const reservation = await ReservationService.update(Number(req.params.id), req.body, user_id, permissions);
            const response = buildResponse(200, "Reserva actualizada exitosamente", reservation);
            res.json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    confirm = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const reservation = await ReservationService.confirm(Number(req.params.id), user_id, permissions);
            const response = buildResponse(200, "Reserva confirmada exitosamente", reservation);
            res.json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    cancel = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const reservation = await ReservationService.cancel(Number(req.params.id), user_id, permissions);
            const response = buildResponse(200, "Reserva cancelada exitosamente", reservation);
            res.json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    delete = async (req, res, next) => {
        try {
            const { user_id, permissions } = req.user;
            const reservation = await ReservationService.delete(Number(req.params.id), user_id, permissions);
            const response = buildResponse(200, "Reserva eliminada exitosamente", reservation);
            res.json(response);
        } catch (error) {
            this.handleError(res, error);
        }
    };

    handleError(res, error) {
        console.log(error);
        let response;
        if (error instanceof NotFoundError) {
            response = buildResponse(404, error.message);
        } else if (error instanceof ConflictError) {
            response = buildResponse(409, error.message);
        } else if (error instanceof DependencyError) {
            response = buildResponse(409, error.message);
        } else {
            response = buildResponse(500, "Internal server error");
        }
        res.status(response.status).json(response);
    }
}
