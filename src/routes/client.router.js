import { Router } from "express";
import { ClientController } from "../controllers/client.controller.js";
import { ClientValidator } from "../validators/client.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";
import { JwtMiddleware } from "../middlewares/jwt.middleware.js";
import { AuthorizationMiddleware } from "../middlewares/authorization.middleware.js";

export class ClientRouter {
    constructor() {
        this.controller = new ClientController();
        this.validator = new ClientValidator();
        this.router = Router();
        this.routes();
    }

    routes() {
        this.router.post(
            "/",
            ValidatorMiddleware(this.validator.createClientSchema),
            this.controller.create
        );

        this.router.get(
            "/",
            ValidatorMiddleware(this.validator.searchClientsSchema),
            this.controller.findAll
        );

        this.router.get(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.findOne
        );

        this.router.put(
            "/:id",
            ValidatorMiddleware(this.validator.updateClientSchema),
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.update
        );

        this.router.delete(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.delete
        );

        this.router.post(
            "/:id/user",
            ValidatorMiddleware(this.validator.createUserSchema),
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.createUser
        );

        this.router.put(
            "/:id/user",
            ValidatorMiddleware(this.validator.createUserSchema),
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.updateUser
        );

        this.router.delete(
            "/:id/user",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.controller.deleteUser
        );
    }

    getRouter() {
        return this.router;
    }
}

/**
 * @swagger
 * tags:
 *   name: Clients
 *   description: Client management and user accounts
 */

/**
 * @swagger
 * /api/clients:
 *   post:
 *     summary: Create a new client
 *     tags: [Clients]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - client_names
 *               - client_lastnames
 *               - client_email
 *               - client_identity_document
 *               - client_address
 *               - client_phone
 *               - client_mobile
 *             properties:
 *               client_names:
 *                 type: string
 *                 description: Client's first names
 *               client_lastnames:
 *                 type: string
 *                 description: Client's last names
 *               client_email:
 *                 type: string
 *                 format: email
 *                 description: Client's email address
 *               client_identity_document:
 *                 type: string
 *                 description: Client's identity document
 *               client_address:
 *                 type: string
 *                 description: Client's address
 *               client_phone:
 *                 type: string
 *                 description: Client's phone number
 *               client_mobile:
 *                 type: string
 *                 description: Client's mobile number
 *     responses:
 *       201:
 *         description: Client created successfully
 *       409:
 *         description: Client with this email or identity document already exists
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients:
 *   get:
 *     summary: Get all clients
 *     tags: [Clients]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in names, lastnames, email, or identity document
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: client_names
 *         schema:
 *           type: string
 *         description: Filter by client names
 *       - in: query
 *         name: client_lastnames
 *         schema:
 *           type: string
 *         description: Filter by client lastnames
 *       - in: query
 *         name: client_email
 *         schema:
 *           type: string
 *         description: Filter by client email
 *       - in: query
 *         name: client_identity_document
 *         schema:
 *           type: string
 *         description: Filter by identity document
 *     responses:
 *       200:
 *         description: List of clients retrieved successfully
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients/{id}:
 *   get:
 *     summary: Get a client by ID
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Client ID
 *     responses:
 *       200:
 *         description: Client retrieved successfully
 *       404:
 *         description: Client not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients/{id}:
 *   put:
 *     summary: Update a client by ID
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Client ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               client_names:
 *                 type: string
 *               client_lastnames:
 *                 type: string
 *               client_email:
 *                 type: string
 *                 format: email
 *               client_identity_document:
 *                 type: string
 *               client_address:
 *                 type: string
 *               client_phone:
 *                 type: string
 *               client_mobile:
 *                 type: string
 *     responses:
 *       200:
 *         description: Client updated successfully
 *       404:
 *         description: Client not found
 *       409:
 *         description: Email or identity document already in use by another client
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients/{id}:
 *   delete:
 *     summary: Soft delete a client by ID
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Client ID
 *     responses:
 *       200:
 *         description: Client deleted successfully
 *       404:
 *         description: Client not found
 *       409:
 *         description: Client has active reservations and cannot be deleted
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients/{id}/user:
 *   post:
 *     summary: Create user account for a client
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Client ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: User password (minimum 8 characters)
 *     responses:
 *       201:
 *         description: User account created successfully
 *       404:
 *         description: Client not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients/{id}/user:
 *   put:
 *     summary: Update user password for a client
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Client ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: New password (minimum 8 characters)
 *     responses:
 *       200:
 *         description: User password updated successfully
 *       404:
 *         description: Client or user not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/clients/{id}/user:
 *   delete:
 *     summary: Delete user account for a client (hard delete)
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Client ID
 *     responses:
 *       200:
 *         description: User account deleted successfully
 *       404:
 *         description: Client or user not found
 *       500:
 *         description: Internal server error
 */
