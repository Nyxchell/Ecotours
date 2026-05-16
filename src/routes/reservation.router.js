import { Router } from "express";
import { ReservationController } from "../controllers/reservation.controller.js";
import { ReservationValidator } from "../validators/reservation.validator.js";
import { JwtMiddleware } from "../middlewares/jwt.middleware.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";
import { AuthorizationMiddleware } from "../middlewares/authorization.middleware.js";

const router = Router();

export class ReservationRouter {
    constructor() {
        this.controller = new ReservationController();
        this.validator = new ReservationValidator();
        this.router = router;
        this.routes();
    }

    routes() {
        this.router.use(JwtMiddleware());

        /**
         * @swagger
         * tags:
         *   name: Reservations
         *   description: API for managing reservations
         */

        /**
         * @swagger
         * /api/reservations:
         *   post:
         *     summary: Create a new reservation
         *     tags: [Reservations]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               client_id:
         *                 type: integer
         *               reservations:
         *                 type: array
         *                 items:
         *                   type: object
         *                   properties:
         *                     service_option_id:
         *                       type: integer
         *                     start_date:
         *                       type: string
         *                       format: date-time
         *                     end_date:
         *                       type: string
         *                       format: date-time
         *                     reserved_units:
         *                       type: integer
         *     responses:
         *       201:
         *         description: Reservation created
         *       409:
         *         description: Conflict
         *       500:
         *         description: Internal server error
         */
        this.router.post(
            "/",
            ValidatorMiddleware(this.validator.createReservationSchema),
            this.controller.create
        );

        /**
         * @swagger
         * /api/reservations:
         *   get:
         *     summary: Get all reservations
         *     tags: [Reservations]
         *     parameters:
         *       - in: query
         *         name: search
         *         schema:
         *           type: string
         *       - in: query
         *         name: page
         *         schema:
         *           type: integer
         *       - in: query
         *         name: limit
         *         schema:
         *           type: integer
         *       - in: query
         *         name: status
         *         schema:
         *           type: string
         *     responses:
         *       200:
         *         description: List of reservations
         *       500:
         *         description: Internal server error
         */
        this.router.get(
            "/",
            ValidatorMiddleware(this.validator.searchReservationSchema),
            this.controller.findAll
        );

        /**
         * @swagger
         * /api/reservations/{id}:
         *   get:
         *     summary: Get reservation by ID
         *     tags: [Reservations]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *     responses:
         *       200:
         *         description: Reservation details
         *       404:
         *         description: Not found
         *       500:
         *         description: Internal server error
         */
        this.router.get(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.findById
        );

        /**
         * @swagger
         * /api/reservations/{id}:
         *   put:
         *     summary: Update reservation
         *     tags: [Reservations]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               reservations:
         *                 type: array
         *                 items:
         *                   type: object
         *                   properties:
         *                     service_option_id:
         *                       type: integer
         *                     start_date:
         *                       type: string
         *                       format: date-time
         *                     end_date:
         *                       type: string
         *                       format: date-time
         *                     reserved_units:
         *                       type: integer
         *     responses:
         *       200:
         *         description: Reservation updated
         *       409:
         *         description: Conflict (e.g. not PENDING)
         *       500:
         *         description: Internal server error
         */
        this.router.put(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            ValidatorMiddleware(this.validator.updateReservationSchema),
            this.controller.update
        );

        /**
         * @swagger
         * /api/reservations/{id}/confirm:
         *   put:
         *     summary: Confirm reservation
         *     tags: [Reservations]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *     responses:
         *       200:
         *         description: Reservation confirmed
         *       403:
         *         description: Forbidden
         *       409:
         *         description: Conflict
         *       500:
         *         description: Internal server error
         */
        this.router.put(
            "/:id/confirm",
            ValidatorMiddleware(this.validator.validateIdSchema),
            AuthorizationMiddleware("ManageReservations"),
            this.controller.confirm
        );

        /**
         * @swagger
         * /api/reservations/{id}/cancel:
         *   put:
         *     summary: Cancel reservation
         *     tags: [Reservations]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *     responses:
         *       200:
         *         description: Reservation cancelled
         *       403:
         *         description: Forbidden
         *       409:
         *         description: Conflict
         *       500:
         *         description: Internal server error
         */
        this.router.put(
            "/:id/cancel",
            ValidatorMiddleware(this.validator.validateIdSchema),
            AuthorizationMiddleware("ManageReservations"),
            this.controller.cancel
        );

        /**
         * @swagger
         * /api/reservations/{id}:
         *   delete:
         *     summary: Delete reservation (soft delete)
         *     tags: [Reservations]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *     responses:
         *       200:
         *         description: Reservation deleted
         *       409:
         *         description: Conflict
         *       500:
         *         description: Internal server error
         */
        this.router.delete(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.delete
        );
    }

    getRouter() {
        return this.router;
    }
}
