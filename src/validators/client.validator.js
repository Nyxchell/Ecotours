import { z } from "zod";

export class ClientValidator {
    createClientSchema = z.object({
        body: z.object({
            client_names: z
                .string()
                .min(1, "El nombre del cliente es requerido")
                .max(100, "El nombre del cliente no puede tener más de 100 caracteres"),
            client_lastnames: z
                .string()
                .min(1, "El apellido del cliente es requerido")
                .max(100, "El apellido del cliente no puede tener más de 100 caracteres"),
            client_email: z
                .string()
                .email("El correo electrónico no es válido")
                .max(100, "El correo electrónico no puede tener más de 100 caracteres"),
            client_identity_document: z
                .string()
                .regex(
                    /([V,E]-\d{7,8})/,
                    "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
                )
                .or(z.string().regex(/([J]-\d{10})/)),
            client_address: z
                .string()
                .min(1, "La dirección es requerida")
                .max(255, "La dirección no puede tener más de 255 caracteres"),
            client_phone: z
                .string()
                .min(1, "El teléfono es requerido")
                .max(20, "El teléfono no puede tener más de 20 caracteres"),
            client_mobile: z
                .string()
                .min(1, "El celular es requerido")
                .max(20, "El celular no puede tener más de 20 caracteres"),
        }),
    });

    updateClientSchema = z.object({
        body: z.object({
            client_names: z
                .string()
                .min(1, "El nombre del cliente es requerido")
                .max(100, "El nombre del cliente no puede tener más de 100 caracteres")
                .optional(),
            client_lastnames: z
                .string()
                .min(1, "El apellido del cliente es requerido")
                .max(100, "El apellido del cliente no puede tener más de 100 caracteres")
                .optional(),
            client_email: z
                .string()
                .email("El correo electrónico no es válido")
                .max(100, "El correo electrónico no puede tener más de 100 caracteres")
                .optional(),
            client_identity_document: z
                .string()
                .regex(
                    /([V,E]-\d{7,8})/,
                    "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
                )
                .or(z.string().regex(/([J]-\d{10})/)),
            client_address: z
                .string()
                .min(1, "La dirección es requerida")
                .max(255, "La dirección no puede tener más de 255 caracteres")
                .optional(),
            client_phone: z
                .string()
                .min(1, "El teléfono es requerido")
                .max(20, "El teléfono no puede tener más de 20 caracteres")
                .optional(),
            client_mobile: z
                .string()
                .min(1, "El celular es requerido")
                .max(20, "El celular no puede tener más de 20 caracteres")
                .optional(),
        }),
    });

    searchClientsSchema = z.object({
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
            client_names: z.string().optional(),
            client_lastnames: z.string().optional(),
            client_email: z.string().optional(),
            client_identity_document: z.string().optional(),
        }),
    });

    validateIdSchema = z.object({
        params: z.object({
            id: z
                .string()
                .regex(/^\d+$/, "El ID debe ser un número entero positivo")
                .transform(Number),
        }),
    });

    createUserSchema = z.object({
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
}
