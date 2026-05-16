import { prisma } from "../databases/prisma.database.js";
import {
    ConflictError,
    NotFoundError,
    DependencyError,
} from "../utils/errorTypes.util.js";
import {
    generatePasswordHash,
    generateSalt,
} from "../utils/password.util.js";

class EmployeeService {
    async create(data) {
        const existingEmployee = await prisma.employee.findFirst({
            where: {
                OR: [
                    { employee_email: data.employee_email },
                    { employee_identity_document: data.employee_identity_document },
                ],
                deletedAt: null,
            },
        });

        if (existingEmployee) {
            throw new ConflictError(
                "Ya existe un empleado con este correo electrónico o documento de identidad"
            );
        }

        const {
            employee_names,
            employee_lastnames,
            employee_email,
            employee_identity_document,
            employee_address,
            employee_phone,
            employee_mobile,
        } = data;

        return await prisma.employee.create({
            data: {
                employee_names,
                employee_lastnames,
                employee_email,
                employee_identity_document,
                employee_address,
                employee_phone,
                employee_mobile,
            },
        });
    }

    async findAll({ page = 1, limit = 10, ...filters } = {}) {
        let where = {
            deletedAt: null,
        };

        if (typeof page !== "number") {
            page = Number(page);
        }

        if (typeof limit !== "number") {
            limit = Number(limit);
        }

        if (filters.search) {
            where.OR = [
                { employee_names: { contains: filters.search, mode: "insensitive" } },
                { employee_lastnames: { contains: filters.search, mode: "insensitive" } },
                { employee_email: { contains: filters.search, mode: "insensitive" } },
                { employee_identity_document: { contains: filters.search, mode: "insensitive" } },
            ];
        }

        let [employees, count] = await Promise.all([
            prisma.employee.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    user: {
                        include: {
                            user_role: {
                                include: {
                                    role: true,
                                },
                            },
                        },
                    },
                },
            }),
            prisma.employee.count({ where }),
        ]);

        employees.forEach((employee) => {
            employee.roles = [];
            if (employee.user && employee.user.user_role && employee.user.user_role.length > 0) {
                employee.roles = employee.user.user_role.map((user_role) => user_role.role);
            }
            delete employee.user;
        });

        const meta = {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit),
        };

        return { employees, meta };
    }

    async findById(id) {
        const employee = await prisma.employee.findUnique({
            where: {
                employee_id: Number(id),
                deletedAt: null,
            },
            include: {
                user: {
                    include: {
                        user_role: {
                            include: {
                                role: true,
                            },
                        },
                    },
                },
            },
        });

        if (!employee) {
            throw new NotFoundError("Empleado no encontrado");
        }

        employee.roles = [];
        if (employee.user && employee.user.user_role && employee.user.user_role.length > 0) {
            employee.roles = employee.user.user_role.map((user_role) => user_role.role);
        }
        delete employee.user;

        return employee;
    }

    async update(id, data) {
        id = Number(id);
        const employee = await this.findById(id);

        // Check for duplicates if updating email or document
        if (data.employee_email || data.employee_identity_document) {
            const existingEmployee = await prisma.employee.findFirst({
                where: {
                    OR: [
                        { employee_email: data.employee_email },
                        { employee_identity_document: data.employee_identity_document },
                    ],
                    employee_id: { not: id },
                    deletedAt: null,
                },
            });

            if (existingEmployee) {
                throw new ConflictError(
                    "Ya existe otro empleado con este correo electrónico o documento de identidad"
                );
            }
        }

        return await prisma.$transaction(async (prisma) => {
            // Update employee
            const updatedEmployee = await prisma.employee.update({
                where: {
                    employee_id: id,
                },
                data: {
                    ...data,
                    updatedAt: new Date(),
                },
            });

            // If email is updated and employee has a user, update user email
            if (data.employee_email && employee.user_id) {
                // Check if new email is already taken by another user
                const existingUser = await prisma.user.findUnique({
                    where: {
                        email: data.employee_email,
                    },
                });

                if (existingUser && existingUser.user_id !== employee.user_id) {
                    throw new ConflictError(
                        "El correo electrónico ya está asociado a otro usuario"
                    );
                }

                await prisma.user.update({
                    where: {
                        user_id: employee.user_id,
                    },
                    data: {
                        email: data.employee_email,
                        updatedAt: new Date(),
                    },
                });
            }

            return updatedEmployee;
        });
    }

    async delete(id) {
        id = Number(id);
        const employee = await this.findById(id);

        return await prisma.$transaction(async (prisma) => {
            // If employee has a user, delete the user (Hard delete)
            if (employee.user_id) {
                // First unlink the user from employee to avoid FK constraint issues if not handled by DB
                await prisma.employee.update({
                    where: { employee_id: id },
                    data: { user_id: null },
                });

                await prisma.user.delete({
                    where: {
                        user_id: employee.user_id,
                    },
                });
            }

            // Soft delete employee
            return await prisma.employee.update({
                where: {
                    employee_id: id,
                },
                data: {
                    deletedAt: new Date(),
                },
            });
        });
    }

    async createUser(id, password) {
        id = Number(id);
        const employee = await this.findById(id);

        if (employee.user_id) {
            throw new ConflictError("El empleado ya tiene un usuario asignado");
        }

        // Check if user with email exists
        const existingUser = await prisma.user.findUnique({
            where: {
                email: employee.employee_email,
            },
        });

        if (existingUser) {
            throw new ConflictError("Ya existe un usuario con el correo del empleado");
        }

        const salt = generateSalt();
        const hashedPassword = generatePasswordHash(password, salt);

        // Transaction to create user and update employee
        return await prisma.$transaction(async (prisma) => {
            const newUser = await prisma.user.create({
                data: {
                    email: employee.employee_email,
                    password: hashedPassword,
                    password_salt: salt,
                },
            });

            return await prisma.employee.update({
                where: {
                    employee_id: id,
                },
                data: {
                    user_id: newUser.user_id,
                },
            });
        });
    }

    async updateUser(id, password) {
        id = Number(id);
        const employee = await this.findById(id);

        if (!employee.user_id) {
            throw new NotFoundError("El empleado no tiene un usuario asignado");
        }

        const salt = generateSalt();
        const hashedPassword = generatePasswordHash(password, salt);

        return await prisma.user.update({
            where: {
                user_id: employee.user_id,
            },
            data: {
                password: hashedPassword,
                password_salt: salt,
                updatedAt: new Date(),
            },
        });
    }

    async deleteUser(id) {
        id = Number(id);
        const employee = await this.findById(id);

        if (!employee.user_id) {
            throw new NotFoundError("El empleado no tiene un usuario asignado");
        }

        const userId = employee.user_id;

        return await prisma.$transaction(async (prisma) => {
            await prisma.employee.update({
                where: { employee_id: id },
                data: { user_id: null },
            });

            return await prisma.user.delete({
                where: {
                    user_id: userId,
                },
            });
        });
    }

    async assignRoles(id, roles) {
        id = Number(id);
        const employee = await this.findById(id);

        return await prisma.$transaction(async tx => {
            const user = await prisma.user.findUnique({
                where: {
                    user_id: employee.user_id,
                },
            });

            if (!user) {
                throw new NotFoundError("Este empleado no tiene usuario");
            }

            if (roles.length === 0) {
                await prisma.userRole.deleteMany({
                    where: {
                        user_id: user.user_id,
                    },
                });
            } else {
                const existingRoles = await prisma.role.findMany({
                    where: {
                        role_id: {
                            in: roles,
                        },
                    },
                });

                if (roles.length !== existingRoles.length) {
                    throw new NotFoundError("Algunos roles no existen");
                }

                await prisma.userRole.deleteMany({
                    where: {
                        user_id: user.user_id,
                    },
                });

                await prisma.userRole.createMany({
                    data: roles.map(role => ({
                        user_id: user.user_id,
                        role_id: role,
                    })),
                });
            }

            return this.findById(id);
        })
    }
}

export default new EmployeeService();
