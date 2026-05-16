import { prisma } from "../databases/prisma.database.js";
import {
    ConflictError,
    NotFoundError,
    DependencyError,
} from "../utils/errorTypes.util.js";

class ReservationService {
    async _calculatePrice(serviceOptionId) {
        const priceOption = await prisma.serviceOptionSellPrice.findFirst({
            where: {
                service_option_id: serviceOptionId,
                validity_date: {
                    lte: new Date()
                },
                deletedAt: null
            },
            orderBy: {
                validity_date: 'desc'
            }
        });

        if (!priceOption) {
            throw new ConflictError(`No hay precio definido para la opción de servicio ${serviceOptionId}`);
        }
        return priceOption.sell_price;
    }

    async create(data, userId, userPermissions) {
        let clientId = data.client_id;
        const canManage = userPermissions.includes("MANAGE_RESERVATIONS");

        if (!canManage) {
            const client = await prisma.client.findUnique({ where: { user_id: userId } });
            if (!client) throw new ConflictError("Empleado no tiene los permisos para crear reservas.");

            if (clientId && clientId !== client.client_id) {
                throw new ConflictError("No puedes crear reservas para otros clientes.");
            }
            clientId = client.client_id;
        } else {
            if (!clientId) throw new ConflictError("El ID del cliente es requerido para empleados.");
        }

        const reservationsData = [];
        for (const item of data.reservations) {
            const price = await this._calculatePrice(item.service_option_id);
            const total = Number(price) * item.reserved_units;

            reservationsData.push({
                service_option_id: item.service_option_id,
                start_date: item.start_date,
                end_date: item.end_date,
                reserved_units: item.reserved_units,
                reservation_price: total
            });
        }

        return await prisma.reservationList.create({
            data: {
                client_id: clientId,
                status: "PENDING",
                reservation: {
                    create: reservationsData
                }
            },
            include: {
                reservation: true
            }
        });
    }

    async findAll(filters, userId, userPermissions) {
        const canManage = userPermissions.includes("MANAGE_RESERVATIONS");
        let where = { deletedAt: null };

        if (!canManage) {
            const client = await prisma.client.findUnique({ where: { user_id: userId } });
            if (!client) return { reservations: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } };
            where.client_id = client.client_id;
        }

        if (filters.search) {
            where.Client = {
                OR: [
                    { client_names: { contains: filters.search, mode: 'insensitive' } },
                    { client_lastnames: { contains: filters.search, mode: 'insensitive' } }
                ]
            };
        }

        if (filters.status) where.status = filters.status;

        const page = Number(filters.page) || 1;
        const limit = Number(filters.limit) || 10;

        const [reservations, count] = await Promise.all([
            prisma.reservationList.findMany({
                where,
                include: {
                    reservation: {
                        include: { service_option: true }
                    },
                    Client: true
                },
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma.reservationList.count({ where })
        ]);

        return {
            reservations,
            meta: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit)
            }
        };
    }

    async findById(id, userId, userPermissions) {
        const canManage = userPermissions.includes("MANAGE_RESERVATIONS");

        const reservation = await prisma.reservationList.findUnique({
            where: { reservation_list_id: id, deletedAt: null },
            include: {
                reservation: {
                    include: { service_option: true }
                },
                Client: true
            }
        });

        if (!reservation) throw new NotFoundError("Reserva no encontrada");

        if (!canManage) {
            const client = await prisma.client.findUnique({ where: { user_id: userId } });
            if (!client || reservation.client_id !== client.client_id) {
                throw new NotFoundError("Reserva no encontrada");
            }
        }

        return reservation;
    }

    async update(id, data, userId, userPermissions) {
        const reservation = await this.findById(id, userId, userPermissions);

        if (reservation.status !== "PENDING") {
            throw new ConflictError("Solo se pueden editar reservas en estado PENDING");
        }

        const reservationsData = [];
        for (const item of data.reservations) {
            const price = await this._calculatePrice(item.service_option_id);
            const total = Number(price) * item.reserved_units;

            reservationsData.push({
                service_option_id: item.service_option_id,
                start_date: item.start_date,
                end_date: item.end_date,
                reserved_units: item.reserved_units,
                reservation_price: total
            });
        }

        return await prisma.$transaction(async (tx) => {
            await tx.reservation.deleteMany({
                where: { reservation_list_id: id }
            });

            return await tx.reservationList.update({
                where: { reservation_list_id: id },
                data: {
                    updatedAt: new Date(),
                    reservation: {
                        create: reservationsData
                    }
                },
                include: { reservation: true }
            });
        });
    }

    async confirm(id, userId, userPermissions) {
        if (!userPermissions.includes("MANAGE_RESERVATIONS")) {
            throw new ConflictError("No tienes permiso para confirmar reservas");
        }

        const reservation = await this.findById(id, userId, userPermissions);

        if (reservation.status !== "PENDING") {
            throw new ConflictError("Solo se pueden confirmar reservas en estado PENDING");
        }

        return await prisma.reservationList.update({
            where: { reservation_list_id: id },
            data: { status: "CONFIRMED" }
        });
    }

    async cancel(id, userId, userPermissions) {
        if (!userPermissions.includes("MANAGE_RESERVATIONS")) {
            throw new ConflictError("No tienes permiso para cancelar reservas");
        }

        const reservation = await this.findById(id, userId, userPermissions);

        if (reservation.status !== "CONFIRMED") {
            throw new ConflictError("Solo se pueden cancelar reservas en estado CONFIRMED");
        }

        return await prisma.reservationList.update({
            where: { reservation_list_id: id },
            data: { status: "CANCELLED" }
        });
    }

    async delete(id, userId, userPermissions) {
        const reservation = await this.findById(id, userId, userPermissions);

        if (reservation.status !== "PENDING") {
            throw new ConflictError("Solo se pueden eliminar reservas en estado PENDING");
        }

        return await prisma.reservationList.update({
            where: { reservation_list_id: id },
            data: { deletedAt: new Date() }
        });
    }
}

export default new ReservationService();
