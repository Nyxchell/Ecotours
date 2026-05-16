import { Router } from "express";
import { ProviderController } from "../controllers/provider.controller.js";
import { ProviderValidator } from "../validators/provider.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class ProviderRouter {
  constructor() {
    this.controller = new ProviderController();
    this.validator = new ProviderValidator();
    this.router = Router();
    this.routes();
  }

  routes() {
    this.router.post(
      "/",
      ValidatorMiddleware(this.validator.createProviderSchema),
      this.controller.create
    );

    this.router.get(
      "/",
      ValidatorMiddleware(this.validator.searchProvidersSchema),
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
      ValidatorMiddleware(this.validator.updateProviderSchema),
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
 *   name: Providers
 *   description: Provider management
 */
