import { z } from "zod";

export class ProviderValidator {
  createProviderSchema = z.object({
    body: z.object({
      provider_name: z
        .string()
        .min(1, "El nombre es requerido")
        .max(64, "El nombre no puede tener más de 64 caracteres")
        .regex(
          /^[a-zA-Z0-9_\-\s.]+$/,
          "El nombre solo puede contener letras, números, guiones, puntos y espacios"
        ),
      provider_description: z
        .string()
        .max(256, "La descripción no puede tener más de 256 caracteres")
        .optional(),
      provider_identity_document: z
        .string()
        .regex(
          /([V,E]-\d{7,8})/,
          "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
        )
        .or(z.string().regex(/([J]-\d{10})/)),
      provider_address: z
        .string()
        .max(256, "La dirección no puede tener más de 256 caracteres"),
      provider_phone: z
        .string()
        .max(64, "El teléfono no puede tener más de 64 caracteres")
        .optional(),
      provider_mobile: z
        .string()
        .max(64, "El móvil no puede tener más de 64 caracteres")
        .optional(),
      provider_email: z.email("El correo electrónico es requerido"),
    }),
  });

  updateProviderSchema = z.object({
    body: z.object({
      provider_name: z
        .string()
        .min(1, "El nombre es requerido")
        .max(64, "El nombre no puede tener más de 64 caracteres")
        .regex(
          /^[a-zA-Z0-9_\-\s.]+$/,
          "El nombre solo puede contener letras, números, puntos, guiones y guiones bajos"
        )
        .optional(),
      provider_description: z
        .string()
        .max(256, "La descripción no puede tener más de 256 caracteres")
        .optional(),
      provider_identity_document: z
        .string()
        .regex(
          /([V,E]-\d{7,8})/,
          "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
        )
        .or(z.string().regex(/([J]-\d{10})/))
        .optional(),
      provider_address: z
        .string()
        .max(256, "La dirección no puede tener más de 256 caracteres")
        .optional(),
      provider_phone: z
        .string()
        .max(64, "El teléfono no puede tener más de 64 caracteres")
        .optional(),
      provider_mobile: z
        .string()
        .max(64, "El móvil no puede tener más de 64 caracteres")
        .optional(),
      provider_email: z.email("El correo electrónico es requerido").optional(),
    }),
  });

  searchProvidersSchema = z.object({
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
      provider_name: z.string().optional(),
      provider_description: z.string().optional(),
      provider_identity_document: z.string().optional(),
      provider_address: z.string().optional(),
      provider_phone: z.string().optional(),
      provider_mobile: z.string().optional(),
      provider_email: z.string().optional(),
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
