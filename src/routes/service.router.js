import { Router } from "express";
import { ServiceController } from "../controllers/service.controller.js";
import { ServiceValidator } from "../validators/service.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class ServiceRouter {
  constructor() {
    this.controller = new ServiceController();
    this.validator = new ServiceValidator();
    this.router = Router();
    this.routes();
  }

  routes() {
    this.router.post(
      "/",
      ValidatorMiddleware(this.validator.createServiceSchema),
      this.controller.create
    );

    this.router.get(
      "/",
      ValidatorMiddleware(this.validator.searchServiceSchema),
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
      ValidatorMiddleware(this.validator.updateServiceSchema),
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
 *   name: Services
 *   description: Service management
 */
