import { Router } from "express";
import { EmployeeController } from "../controllers/employee.controller.js";
import { EmployeeValidator } from "../validators/employee.validator.js";
import { ValidatorMiddleware } from "../middlewares/validator.middleware.js";

export class EmployeeRouter {
    constructor() {
        this.router = Router();
        this.employeeController = new EmployeeController();
        this.validator = new EmployeeValidator();
        this.routes();
    }

    routes() {
        /**
         * @swagger
         * tags:
         *   name: Employees
         *   description: Employee management
         */

        /**
         * @swagger
         * /api/employees:
         *   get:
         *     summary: Get all employees
         *     tags: [Employees]
         *     parameters:
         *       - in: query
         *         name: search
         *         schema:
         *           type: string
         *         description: Search term
         *       - in: query
         *         name: page
         *         schema:
         *           type: integer
         *         description: Page number
         *       - in: query
         *         name: limit
         *         schema:
         *           type: integer
         *         description: Items per page
         *     responses:
         *       200:
         *         description: List of employees
         */
        this.router.get(
            "/",
            ValidatorMiddleware(this.validator.searchEmployeesSchema),
            this.employeeController.findAll
        );

        /**
         * @swagger
         * /api/employees/{id}:
         *   get:
         *     summary: Get employee by ID
         *     tags: [Employees]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Employee ID
         *     responses:
         *       200:
         *         description: Employee details
         *       404:
         *         description: Employee not found
         */
        this.router.get(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.employeeController.findOne
        );

        /**
         * @swagger
         * /api/employees:
         *   post:
         *     summary: Create a new employee
         *     tags: [Employees]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - employee_names
         *               - employee_lastnames
         *               - employee_email
         *               - employee_identity_document
         *               - employee_address
         *               - employee_phone
         *               - employee_mobile
         *             properties:
         *               employee_names:
         *                 type: string
         *               employee_lastnames:
         *                 type: string
         *               employee_email:
         *                 type: string
         *               employee_identity_document:
         *                 type: string
         *               employee_address:
         *                 type: string
         *               employee_phone:
         *                 type: string
         *               employee_mobile:
         *                 type: string
         *     responses:
         *       201:
         *         description: Employee created
         *       409:
         *         description: Employee already exists
         */
        this.router.post(
            "/",
            ValidatorMiddleware(this.validator.createEmployeeSchema),
            this.employeeController.create
        );

        /**
         * @swagger
         * /api/employees/{id}:
         *   put:
         *     summary: Update an employee
         *     tags: [Employees]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Employee ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               employee_names:
         *                 type: string
         *               employee_lastnames:
         *                 type: string
         *               employee_email:
         *                 type: string
         *               employee_identity_document:
         *                 type: string
         *               employee_address:
         *                 type: string
         *               employee_phone:
         *                 type: string
         *               employee_mobile:
         *                 type: string
         *     responses:
         *       200:
         *         description: Employee updated
         *       404:
         *         description: Employee not found
         *       409:
         *         description: Conflict
         */
        this.router.put(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            ValidatorMiddleware(this.validator.updateEmployeeSchema),
            this.employeeController.update
        );

        /**
         * @swagger
         * /api/employees/{id}:
         *   delete:
         *     summary: Delete an employee (Soft delete)
         *     tags: [Employees]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Employee ID
         *     responses:
         *       200:
         *         description: Employee deleted
         *       404:
         *         description: Employee not found
         */
        this.router.delete(
            "/:id",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.employeeController.delete
        );

        /**
         * @swagger
         * /api/employees/{id}/user:
         *   post:
         *     summary: Create user for employee
         *     tags: [Employees]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Employee ID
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
         *     responses:
         *       201:
         *         description: User created
         *       404:
         *         description: Employee not found
         *       409:
         *         description: User already exists
         */
        this.router.post(
            "/:id/user",
            ValidatorMiddleware(this.validator.createUserSchema),
            this.employeeController.createUser
        );

        /**
         * @swagger
         * /api/employees/{id}/user:
         *   put:
         *     summary: Update user password
         *     tags: [Employees]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Employee ID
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
         *     responses:
         *       200:
         *         description: User updated
         *       404:
         *         description: Employee or user not found
         */
        this.router.put(
            "/:id/user",
            ValidatorMiddleware(this.validator.updateUserSchema),
            this.employeeController.updateUser
        );

        /**
         * @swagger
         * /api/employees/{id}/user:
         *   delete:
         *     summary: Delete user for employee (Hard delete)
         *     tags: [Employees]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         schema:
         *           type: integer
         *         description: Employee ID
         *     responses:
         *       200:
         *         description: User deleted
         *       404:
         *         description: Employee or user not found
         */
        this.router.delete(
            "/:id/user",
            ValidatorMiddleware(this.validator.validateIdSchema),
            this.employeeController.deleteUser
        );

        this.router.put(
            "/:id/roles",
            ValidatorMiddleware(this.validator.validateIdSchema),
            ValidatorMiddleware(this.validator.assignRolesSchema),
            this.employeeController.assignRoles
        );
    }

    getRouter() {
        return this.router;
    }
}
