import { Router } from "express";
import { ServiceOptionAttributeController } from "../controllers/serviceOptionAttribute.controller.js";
import { ServiceOptionAttributeValidator } from "../validators/serviceOptionAttribute.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class ServiceOptionAttributeRouter {
  constructor() {
    this.controller = new ServiceOptionAttributeController();
    this.validator = new ServiceOptionAttributeValidator();
    this.router = Router();
    this.routes();
  }

  routes() {
    this.router.post(
      "/",
      ValidatorMiddleware(this.validator.createServiceOptionAttributeSchema),
      this.controller.create
    );

    this.router.get(
      "/",
      ValidatorMiddleware(this.validator.getAllServiceOptionAttributeSchema),
      this.controller.findAll
    );

    this.router.get(
      "/:id",
      ValidatorMiddleware(this.validator.idParamSchema),
      this.controller.findOne
    );

    this.router.put(
      "/:id",
      ValidatorMiddleware(this.validator.updateServiceOptionAttributeSchema),
      this.controller.update
    );

    this.router.delete(
      "/:id",
      ValidatorMiddleware(this.validator.deleteServiceOptionAttributeSchema),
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
 *   name: Service Option Attributes
 *   description: Service option attribute management
 */
