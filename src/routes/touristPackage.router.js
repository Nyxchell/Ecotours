import { Router } from "express";
import { TouristPackageController } from "../controllers/touristPackage.controller.js";
import { TouristPackageValidator } from "../validators/touristPackage.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class TouristPackageRouter {
  constructor() {
    this.router = Router();
    this.controller = new TouristPackageController();
    this.validator = new TouristPackageValidator();
    this.routes();
  }

  routes() {
    /**
     * @swagger
     * /api/tourist-packages:
     *   post:
     *     summary: Create a new tourist package
     *     tags: [Tourist Packages]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - tourist_package_name
     *             properties:
     *               tourist_package_name:
     *                 type: string
     *                 minLength: 1
     *                 maxLength: 64
     *                 pattern: '^[a-zA-Z0-9_\-\s]+$'
     *               tourist_package_description:
     *                 type: string
     *                 maxLength: 256
     *               tourist_package_policy:
     *                 type: string
     *                 maxLength: 4096
     *     responses:
     *       201:
     *         description: Tourist package created successfully
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 status:
     *                   type: number
     *                   example: 201
     *                 message:
     *                   type: string
     *                   example: "Paquete turístico creado exitosamente"
     *                 meta:
     *                   type: object
     *                   example: {}
     *                 data:
     *                   $ref: '#/components/schemas/TouristPackage'
     *       400:
     *         description: Validation error
     *       401:
     *         description: Unauthorized
     *       500:
     *         description: Internal server error
     */
    this.router.post(
      "/",
      ValidatorMiddleware(this.validator.createTouristPackageSchema),
      this.controller.create
    );

    this.router.get(
      "/",
      ValidatorMiddleware(this.validator.getAllTouristPackageSchema),
      this.controller.findAll
    );

    this.router.get(
      "/:id",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.getTouristPackageSchema),
      this.controller.findById
    );

    this.router.put(
      "/:id",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.updateTouristPackageSchema),
      this.controller.update
    );

    this.router.delete(
      "/:id",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.deleteTouristPackageSchema),
      this.controller.delete
    );

    this.router.post(
      "/:id/services",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.manageServiceSchema),
      this.controller.addService
    );

    this.router.delete(
      "/:id/services",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.manageServiceSchema),
      this.controller.removeService
    );

    this.router.get(
      "/:id/images/:imageUid",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.touristPackageImageUidSchema),
      this.controller.findImage
    );

    this.router.post(
      "/:id/images",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.addImageSchema),
      this.controller.addImage
    );

    this.router.delete(
      "/:id/images/:imageUid",
      ValidatorMiddleware(this.validator.touristPackageIdSchema),
      ValidatorMiddleware(this.validator.touristPackageImageUidSchema),
      this.controller.removeImage
    );
  }

  getRouter() {
    return this.router;
  }
}

/**
 * @swagger
 * tags:
 *   name: Tourist Packages
 *   description: Tourist package management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     TouristPackage:
 *       type: object
 *       properties:
 *         tourist_package_id:
 *           type: integer
 *           format: int64
 *         tourist_package_name:
 *           type: string
 *           minLength: 1
 *           maxLength: 64
 *           pattern: '^[a-zA-Z0-9_\-\s]+$'
 *         tourist_package_description:
 *           type: string
 *           maxLength: 256
 *         tourist_package_policy:
 *           type: string
 *           maxLength: 4096
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         TouristPackageService:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/TouristPackageService'
 *         TouristPackageImage:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/TouristPackageImage'
 *     TouristPackageImage:
 *       type: object
 *       properties:
 *         tourist_package_image_id:
 *           type: integer
 *           format: int64
 *         tourist_package_id:
 *           type: integer
 *           format: int64
 *         uri:
 *           type: string
 *           format: uri
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */
