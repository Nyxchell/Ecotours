import { Router } from "express";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";
import { AuthController } from "../controllers/auth.controller.js";
import { AuthValidator } from "../validators/auth.validator.js";

const router = Router();

export class AuthRouter {
  constructor() {
    this.authValidator = new AuthValidator();
    this.authController = new AuthController();
    this.router = router;
    this.routes();
  }

  routes() {
    this.router.post(
      "/register",
      ValidatorMiddleware(this.authValidator.registerValidator),
      this.authValidator.validateIfEmailIsUsedMiddleware,
      this.authController.register
    );

    this.router.post(
      "/login",
      ValidatorMiddleware(this.authValidator.loginValidator),
      this.authController.login
    );
  }

  getRouter() {
    return this.router;
  }
}

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User authentication and authorization
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new client
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - client_names
 *               - client_lastnames
 *               - client_identity_document
 *               - client_address
 *               - client_phone
 *               - client_mobile
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               client_names:
 *                 type: string
 *               client_lastnames:
 *                 type: string
 *               client_identity_document:
 *                 type: string
 *               client_address:
 *                 type: string
 *               client_phone:
 *                 type: string
 *               client_mobile:
 *                 type: string
 *               afiliate_existing_user:
 *                 type: boolean
 *                 description: Set to true to link new user to existing client
 *     responses:
 *       201:
 *         description: User and Client registered successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: User or Client already exists
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login for clients and employees
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *       401:
 *         description: Invalid credentials
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
