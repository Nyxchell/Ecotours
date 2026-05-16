import { Router } from "express";
import { RoleController } from "../controllers/role.controller.js";
import { RoleValidator } from "../validators/role.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class RoleRouter {
	constructor() {
		this.controller = new RoleController();
		this.validator = new RoleValidator();
		this.router = Router();
		this.routes();
	}

	routes() {
		this.router.post(
			"/",
			ValidatorMiddleware(this.validator.createRoleSchema),
			this.controller.create
		);

		this.router.get(
			"/",
			ValidatorMiddleware(this.validator.searchRolesSchema),
			this.controller.findAll
		);

		this.router.get(
			"/:id",
			ValidatorMiddleware(this.validator.validateIdSchema),
			this.controller.findOne
		);

		this.router.put(
			"/:id",
			ValidatorMiddleware(this.validator.updateRoleSchema),
			ValidatorMiddleware(this.validator.validateIdSchema),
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
 *   name: Roles
 *   description: Role management
 */
