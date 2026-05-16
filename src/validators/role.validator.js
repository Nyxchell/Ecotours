import { z } from "zod";

export class RoleValidator {
    createRoleSchema = z.object({
        body: z.object({
            role_name: z
                .string()
                .min(1, "El nombre del rol es requerido")
                .max(64, "El nombre del rol no puede tener más de 64 caracteres"),
            role_description: z
                .string()
                .max(256, "La descripción no puede tener más de 256 caracteres")
                .optional(),
            permissions: z
                .array(z.number().int().positive("El ID del permiso debe ser un número entero positivo"))
                .optional(),
        }),
    });

    updateRoleSchema = z.object({
        body: z.object({
            role_name: z
                .string()
                .min(1, "El nombre del rol es requerido")
                .max(64, "El nombre del rol no puede tener más de 64 caracteres")
                .optional(),
            role_description: z
                .string()
                .max(256, "La descripción no puede tener más de 256 caracteres")
                .optional(),
            permissions: z
                .array(z.number().int().positive("El ID del permiso debe ser un número entero positivo"))
                .optional(),
        }),
    });

    searchRolesSchema = z.object({
        query: z.object({
            search: z.string().optional(),
            page: z
                .string()
                .regex(/^[0-9]+$/, "La página debe ser un número entero positivo")
                .optional(),
            limit: z
                .string()
                .regex(/^[0-9]+$/, "El límite debe ser un número entero positivo")
                .optional(),
            role_name: z.string().optional(),
            role_description: z.string().optional(),
        }),
    });

    validateIdSchema = z.object({
        params: z.object({
            id: z
                .string()
                .regex(/^\d+$/, "El ID debe ser un número entero positivo")
                .transform(Number, "El ID debe ser un número entero positivo"),
        }),
    });
}