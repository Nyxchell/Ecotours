import { prisma } from "../databases/prisma.database.js";
import {
    ConflictError,
    NotFoundError,
    DependencyError,
} from "../utils/errorTypes.util.js";
import { generatePasswordHash, generateSalt } from "../utils/password.util.js";

class ClientService {
    async create(data) {
        const existingClient = await prisma.client.findFirst({
            where: {
                OR: [
                    { client_email: data.client_email },
                    { client_identity_document: data.client_identity_document },
                ],
                deletedAt: null,
            },
        });

        if (existingClient) {
            throw new ConflictError(
                "Ya existe un cliente con este correo electrónico o documento de identidad"
            );
        }

        const {
            client_names,
            client_lastnames,
            client_email,
            client_identity_document,
            client_address,
            client_phone,
            client_mobile,
        } = data;

        return await prisma.client.create({
            data: {
                client_names,
                client_lastnames,
                client_email,
                client_identity_document,
                client_address,
                client_phone,
                client_mobile,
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
                { client_names: { contains: filters.search, mode: "insensitive" } },
                { client_lastnames: { contains: filters.search, mode: "insensitive" } },
                { client_email: { contains: filters.search, mode: "insensitive" } },
                { client_identity_document: { contains: filters.search, mode: "insensitive" } },
            ];
        }

        let [clients, count] = await Promise.all([
            prisma.client.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.client.count({ where }),
        ]);

        const meta = {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit),
        };

        return { clients, meta };
    }

    async findById(id) {
        const client = await prisma.client.findUnique({
            where: {
                client_id: Number(id),
                deletedAt: null,
            },
        });

        if (!client) {
            throw new NotFoundError("Cliente no encontrado");
        }

        return client;
    }

    async update(id, data) {
        id = Number(id);
        const client = await this.findById(id);

        // Check for duplicates if updating email or document
        if (data.client_email || data.client_identity_document) {
            const existingClient = await prisma.client.findFirst({
                where: {
                    OR: [
                        { client_email: data.client_email },
                        { client_identity_document: data.client_identity_document },
                    ],
                    client_id: { not: id },
                    deletedAt: null,
                },
            });

            if (existingClient) {
                throw new ConflictError(
                    "Ya existe otro cliente con este correo electrónico o documento de identidad"
                );
            }
        }

        return await prisma.$transaction(async (prisma) => {
            // Update client
            const updatedClient = await prisma.client.update({
                where: {
                    client_id: id,
                },
                data: {
                    ...data,
                    updatedAt: new Date(),
                },
            });

            // If email is updated and client has a user, update user email
            if (data.client_email && client.user_id) {
                // Check if new email is already taken by another user
                const existingUser = await prisma.user.findUnique({
                    where: {
                        email: data.client_email,
                    },
                });

                if (existingUser && existingUser.user_id !== client.user_id) {
                    throw new ConflictError(
                        "El correo electrónico ya está asociado a otro usuario"
                    );
                }

                await prisma.user.update({
                    where: {
                        user_id: client.user_id,
                    },
                    data: {
                        email: data.client_email,
                        updatedAt: new Date(),
                    },
                });
            }

            return updatedClient;
        });
    }

    async delete(id) {
        id = Number(id);
        const client = await this.findById(id);

        // Check for active reservations (deletedAt === null)
        const activeReservations = await prisma.reservationList.findFirst({
            where: {
                client_id: id,
                deletedAt: null,
            },
        });

        if (activeReservations) {
            throw new DependencyError("No se puede eliminar el cliente porque tiene reservas activas");
        }

        return await prisma.$transaction(async (prisma) => {
            // If client has a user, delete the user (Hard delete)
            if (client.user_id) {
                // First unlink the user from client to avoid FK constraint issues
                await prisma.client.update({
                    where: { client_id: id },
                    data: { user_id: null },
                });

                await prisma.user.delete({
                    where: {
                        user_id: client.user_id,
                    },
                });
            }

            // Soft delete client
            return await prisma.client.update({
                where: {
                    client_id: id,
                },
                data: {
                    deletedAt: new Date(),
                },
            });
        });
    }

    async createUser(id, password) {
        id = Number(id);
        const client = await this.findById(id);

        if (client.user_id) {
            throw new ConflictError("El cliente ya tiene un usuario asignado");
        }

        // Check if user with email exists
        const existingUser = await prisma.user.findUnique({
            where: {
                email: client.client_email,
            },
        });

        if (existingUser) {
            throw new ConflictError("Ya existe un usuario con el correo del cliente");
        }

        const salt = generateSalt();
        const hashedPassword = generatePasswordHash(password, salt);

        // Transaction to create user and update client
        return await prisma.$transaction(async (prisma) => {
            const role = await prisma.role.findFirst({
                where: {
                    role_name: "CLIENT"
                },
            });

            const newUser = await prisma.user.create({
                data: {
                    email: client.client_email,
                    password: hashedPassword,
                    password_salt: salt,
                    user_role: {
                        create: [
                            {
                                role_id: role.role_id
                            }
                        ]
                    }
                },
            });

            return await prisma.client.update({
                where: {
                    client_id: id,
                },
                data: {
                    user_id: newUser.user_id,
                },
            });
        });
    }

    async updateUser(id, password) {
        id = Number(id);
        const client = await this.findById(id);

        if (!client.user_id) {
            throw new NotFoundError("El cliente no tiene un usuario asignado");
        }

        const salt = generateSalt();
        const hashedPassword = generatePasswordHash(password, salt);

        return await prisma.user.update({
            where: {
                user_id: client.user_id,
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
        const client = await this.findById(id);

        if (!client.user_id) {
            throw new NotFoundError("El cliente no tiene un usuario asignado");
        }

        const userId = client.user_id;

        return await prisma.$transaction(async (prisma) => {
            await prisma.client.update({
                where: { client_id: id },
                data: { user_id: null },
            });

            return await prisma.user.delete({
                where: {
                    user_id: userId,
                },
            });
        });
    }
}

export default new ClientService();
