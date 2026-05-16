import { z } from "zod";

export class EmployeeValidator {
    createEmployeeSchema = z.object({
        body: z.object({
            employee_names: z
                .string()
                .min(3, "El nombre del empleado debe tener al menos 3 caracteres")
                .max(255, "El nombre del empleado no puede tener más de 255 caracteres"),
            employee_lastnames: z
                .string()
                .min(3, "El apellido del empleado debe tener al menos 3 caracteres")
                .max(255, "El apellido del empleado no puede tener más de 255 caracteres"),
            employee_email: z
                .string()
                .email("El correo electrónico del empleado no es válido"),
            employee_identity_document: z
                .string()
                .regex(
                    /([V,E]-\d{7,8})/,
                    "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
                )
                .or(z.string().regex(/([J]-\d{10})/)),
            employee_address: z
                .string()
                .min(3, "La dirección debe tener al menos 3 caracteres")
                .max(255, "La dirección no puede tener más de 255 caracteres"),
            employee_phone: z
                .string()
                .min(3, "El teléfono debe tener al menos 3 caracteres")
                .max(20, "El teléfono no puede tener más de 20 caracteres"),
            employee_mobile: z
                .string()
                .min(3, "El móvil debe tener al menos 3 caracteres")
                .max(20, "El móvil no puede tener más de 20 caracteres"),
        }),
    });

    updateEmployeeSchema = z.object({
        body: z.object({
            employee_names: z
                .string()
                .min(3, "El nombre del empleado debe tener al menos 3 caracteres")
                .max(255, "El nombre del empleado no puede tener más de 255 caracteres")
                .optional(),
            employee_lastnames: z
                .string()
                .min(3, "El apellido del empleado debe tener al menos 3 caracteres")
                .max(255, "El apellido del empleado no puede tener más de 255 caracteres")
                .optional(),
            employee_email: z
                .string()
                .email("El correo electrónico del empleado no es válido")
                .optional(),
            employee_identity_document: z
                .string()
                .regex(
                    /([V,E]-\d{7,8})/,
                    "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
                )
                .or(z.string().regex(/([J]-\d{10})/))
                .optional(),
            employee_address: z
                .string()
                .min(3, "La dirección debe tener al menos 3 caracteres")
                .max(255, "La dirección no puede tener más de 255 caracteres")
                .optional(),
            employee_phone: z
                .string()
                .min(3, "El teléfono debe tener al menos 3 caracteres")
                .max(20, "El teléfono no puede tener más de 20 caracteres")
                .optional(),
            employee_mobile: z
                .string()
                .min(3, "El móvil debe tener al menos 3 caracteres")
                .max(20, "El móvil no puede tener más de 20 caracteres")
                .optional(),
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

    createUserSchema = z.object({
        params: z.object({
            id: z
                .string()
                .regex(/^\d+$/, "El ID debe ser un número entero positivo")
                .transform(Number, "El ID debe ser un número entero positivo"),
        }),
        body: z.object({
            password: z
                .string()
                .min(8, "La contraseña debe tener al menos 8 caracteres")
                .max(32, "La contraseña no puede tener más de 32 caracteres")
                .regex(
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/,
                    "La contraseña debe contener al menos una letra minúscula, una letra mayúscula, un número y un carácter especial"
                ),
        }),
    });

    updateUserSchema = z.object({
        params: z.object({
            id: z
                .string()
                .regex(/^\d+$/, "El ID debe ser un número entero positivo")
                .transform(Number, "El ID debe ser un número entero positivo"),
        }),
        body: z.object({
            password: z
                .string()
                .min(8, "La contraseña debe tener al menos 8 caracteres")
                .max(32, "La contraseña no puede tener más de 32 caracteres")
                .regex(
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/,
                    "La contraseña debe contener al menos una letra minúscula, una letra mayúscula, un número y un carácter especial"
                ),
        }),
    });

    searchEmployeesSchema = z.object({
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
            employee_names: z.string().optional(),
            employee_lastnames: z.string().optional(),
            employee_email: z.string().optional(),
            employee_identity_document: z
                .string()
                .regex(
                    /([V,E]-\d{7,8})/,
                    "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
                )
                .or(z.string().regex(/([J]-\d{10})/))
                .optional(),
        }),
    });

    assignRolesSchema = z.object({
        params: z.object({
            id: z
                .string()
                .regex(/^\d+$/, "El ID debe ser un número entero positivo")
                .transform(Number),
        }),
        body: z.object({
            roles: z
                .array(
                    z.number().int().positive("El ID del rol debe ser un número entero positivo")
                )
                .refine(
                    (arr) => !arr.includes(1),
                    "No se puede asignar el rol \"Client\" a un empleado"
                )
        }),
    });
}