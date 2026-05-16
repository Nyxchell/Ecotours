import { z } from "zod";

export class ServiceValidator {
  // Esquema para la creación de un servicio
  createServiceSchema = z.object({
    body: z.object({
      service_name: z
        .string()
        .min(1, "El nombre es requerido")
        .max(64, "El nombre no puede tener más de 64 caracteres")
        .regex(
          /^[a-zA-Z0-9_\-\s]+$/,
          "El nombre solo puede contener letras, números, guiones y guiones bajos"
        ),
      service_description: z
        .string()
        .max(256, "La descripción no puede tener más de 256 caracteres")
        .optional(),
      service_classification_id: z
        .number("El ID debe ser un número entero positivo")
        .min(1, "El ID debe ser un número entero positivo"),
    }),
  });

  // Esquema para la actualización de un servicio
  updateServiceSchema = z.object({
    body: z.object({
      service_name: z
        .string()
        .min(1, "El nombre es requerido")
        .max(64, "El nombre no puede tener más de 64 caracteres")
        .regex(
          /^[a-zA-Z0-9_\-\s]+$/,
          "El nombre solo puede contener letras, números, guiones y guiones bajos"
        )
        .optional(),
      service_description: z
        .string()
        .max(256, "La descripción no puede tener más de 256 caracteres")
        .optional(),
      service_classification_id: z
        .number("El ID debe ser un número entero positivo")
        .min(1, "El ID debe ser un número entero positivo")
        .optional(),
    }),
  });

  // Esquema para la búsqueda de servicios
  searchServiceSchema = z.object({
    query: z.object({
      service_name: z.string().optional(),
      service_description: z.string().optional(),
      service_classification_id: z
        .number("El ID debe ser un número entero positivo")
        .min(1, "El ID debe ser un número entero positivo")
        .optional(),
      search: z.string().optional(),
      page: z.string().regex(/^\d+$/).transform(Number).default("1"),
      limit: z.string().regex(/^\d+$/).transform(Number).default("10"),
    }),
  });

  // Esquema para validar el ID en los parámetros de la ruta
  validateIdSchema = z.object({
    params: z.object({
      id: z
        .string()
        .regex(/^\d+$/, "El ID debe ser un número entero positivo")
        .transform(Number, "El ID debe ser un número entero positivo"),
    }),
  });
}
