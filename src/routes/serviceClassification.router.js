import { Router } from "express";
import { ServiceClassificationController } from "../controllers/serviceClassification.controller.js";
import { ServiceClassificationValidator } from "../validators/serviceClassification.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class ServiceClassificationRouter {
  constructor() {
    this.controller = new ServiceClassificationController();
    this.validator = new ServiceClassificationValidator();
    this.router = Router();
    this.routes();
  }

  routes() {
    this.router.post(
      "/",
      ValidatorMiddleware(this.validator.createServiceClassificationSchema),
      this.controller.create
    );

    this.router.get(
      "/",
      ValidatorMiddleware(this.validator.searchServiceClassificationSchema),
      this.controller.findAll
    );

    this.router.get(
      "/:id",
      ValidatorMiddleware(this.validator.validateIdSchema),
      this.controller.findOne
    );

    this.router.put(
      "/:id",
      ValidatorMiddleware(this.validator.validateIdSchema),
      ValidatorMiddleware(this.validator.updateServiceClassificationSchema),
      this.controller.update
    );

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

/**
 * @swagger
 * tags:
 *   name: Service Classifications
 *   description: Service classification management
 */
