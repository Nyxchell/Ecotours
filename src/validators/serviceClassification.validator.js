import { z } from 'zod';

export class ServiceClassificationValidator {
  // Esquema para la creación de una clasificación de servicio
  createServiceClassificationSchema = z.object({
    body: z.object({
      service_classification_name: z
        .string()
        .min(1, 'El nombre es requerido')
        .max(24, 'El nombre no puede tener más de 24 caracteres')
        .regex(
          /^[a-zA-Z0-9_\-\s]+$/,
          'El nombre solo puede contener letras, números, guiones y guiones bajos'
        ),
      service_classification_description: z
        .string()
        .max(256, 'La descripción no puede tener más de 256 caracteres')
        .optional(),
    }),
  });

  // Esquema para la actualización de una clasificación de servicio
  updateServiceClassificationSchema = z.object({
    body: z.object({
      service_classification_name: z
        .string()
        .min(1, 'El nombre es requerido')
        .max(24, 'El nombre no puede tener más de 24 caracteres')
        .regex(
          /^[a-zA-Z0-9_\-\s]+$/,
          'El nombre solo puede contener letras, números, guiones y guiones bajos'
        )
        .optional(),
      service_classification_description: z
        .string()
        .max(256, 'La descripción no puede tener más de 256 caracteres')
        .optional(),
    }),
  });

  // Esquema para la búsqueda de clasificaciones
  searchServiceClassificationSchema = z.object({
    query: z.object({
      service_classification_name: z.string().optional(),
      service_classification_description: z.string().optional(),
      search: z.string().optional(),
      page: z.string().regex(/^\d+$/).transform(Number).default('1'),
      limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
    }),
  });

  // Esquema para validar el ID en los parámetros de la ruta
  validateIdSchema = z.object({
    params: z.object({
      id: z.string().regex(/^\d+$/, 'El ID debe ser un número entero positivo').transform(Number, 'El ID debe ser un número entero positivo'),
    }),
  });
}
