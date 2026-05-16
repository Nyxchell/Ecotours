import { z } from "zod";

export class ReservationValidator {
    createReservationSchema = z.object({
        body: z.object({
            client_id: z.number().int().positive().optional(), // Optional, inferred from user if not provided
            reservations: z.array(
                z.object({
                    service_option_id: z.number().int().positive("El ID de la opción de servicio es requerido"),
                    start_date: z.string().datetime({ offset: true }, "La fecha de inicio debe ser una fecha válida"),
                    end_date: z.string().datetime({ offset: true }, "La fecha de fin debe ser una fecha válida"),
                    reserved_units: z.number().int().positive("La cantidad de unidades debe ser mayor a 0"),
                })
            ).min(1, "Debe incluir al menos una reserva"),
        }),
    });

    updateReservationSchema = z.object({
        body: z.object({
            reservations: z.array(
                z.object({
                    service_option_id: z.number().int().positive("El ID de la opción de servicio es requerido"),
                    start_date: z.string().datetime({ offset: true }, "La fecha de inicio debe ser una fecha válida"),
                    end_date: z.string().datetime({ offset: true }, "La fecha de fin debe ser una fecha válida"),
                    reserved_units: z.number().int().positive("La cantidad de unidades debe ser mayor a 0"),
                })
            ).min(1, "Debe incluir al menos una reserva"),
        }),
    });

    searchReservationSchema = z.object({
        query: z.object({
            search: z.string().optional(),
            page: z.string().regex(/^[0-9]+$/).transform(Number).optional(),
            limit: z.string().regex(/^[0-9]+$/).transform(Number).optional(),
            status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]).optional(),
            start_date: z.string().datetime({ offset: true }).optional(),
            end_date: z.string().datetime({ offset: true }).optional(),
        }),
    });

    validateIdSchema = z.object({
        params: z.object({
            id: z.string().regex(/^\d+$/).transform(Number),
        }),
    });
}

/* Create example



*/