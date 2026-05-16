import { Router } from "express";
import { ServiceOptionController } from "../controllers/serviceOption.controller.js";
import { ServiceOptionValidator } from "../validators/serviceOption.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class ServiceOptionRouter {
  constructor() {
    this.controller = new ServiceOptionController();
    this.validator = new ServiceOptionValidator();
    this.router = Router();
    this.routes();
  }

  routes() {
    this.router.post(
      "/",
      ValidatorMiddleware(this.validator.createServiceOptionSchema),
      this.controller.create
    );

    this.router.get(
      "/",
      ValidatorMiddleware(this.validator.findAllServiceOptionSchema),
      this.controller.findAll
    );

    this.router.get(
      "/:id",
      ValidatorMiddleware(this.validator.idSchema),
      this.controller.findById
    );

    this.router.put(
      "/:id",
      ValidatorMiddleware(this.validator.updateServiceOptionSchema),
      this.controller.update
    );

    this.router.delete(
      "/:id",
      ValidatorMiddleware(this.validator.idSchema),
      this.controller.delete
    );

    this.router.post(
      "/:id/attributes/:attribute_id",
      ValidatorMiddleware(this.validator.addAttributeSchema),
      this.controller.addAttribute
    );

    this.router.put(
      "/:id/attributes/:attribute_id",
      ValidatorMiddleware(this.validator.updateAttributeSchema),
      this.controller.updateAttribute
    );

    this.router.delete(
      "/:id/attributes/:attribute_id",
      ValidatorMiddleware(this.validator.deleteAttributeSchema),
      this.controller.deleteAttribute
    );

    this.router.get(
      "/:id/price-history",
      ValidatorMiddleware(this.validator.idSchema),
      this.controller.getPriceHistory
    );
  }

  getRouter() {
    return this.router;
  }
}
