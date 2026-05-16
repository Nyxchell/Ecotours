import { z } from "zod";

export class ServiceOptionAttributeValidator {
  // CREATE
  createServiceOptionAttributeSchema = z.object({
    body: z.object({
      attribute_name: z
        .string("El nombre del atributo es requerido")
        .regex(
          /^[a-zA-Z0-9 \-]+$/u,
          "Solo se permiten caracteres alfanumericos, guiones y espacios"
        )
        .min(1, "El nombre no puede estar vacío")
        .max(32, "Máximo 32 caracteres"),
      attribute_description: z
        .string("La descripción del atributo debe ser texto")
        .max(256, "Máximo 256 caracteres")
        .optional(),
    }),
  });

  getAllServiceOptionAttributeSchema = z.object({
    query: z.object({
      page: z
        .string()
        .regex(/^[0-9]+$/, "La página debe ser un número")
        .refine((value) => parseInt(value) > 0, "La página debe ser positiva")
        .optional(),
      limit: z
        .string()
        .regex(/^[0-9]+$/, "El límite debe ser un número")
        .refine((value) => parseInt(value) > 0, "El límite debe ser positivo")
        .optional(),
      search: z.string().optional(),
      attribute_name: z.string().optional(),
      attribute_description: z.string().optional(),
    }),
  });

  // ID para GET / DELETE / UPDATE
  idParamSchema = z.object({
    params: z.object({
      id: z.string().regex(/^[0-9]+$/),
    }),
  });

  // UPDATE
  updateServiceOptionAttributeSchema = z.object({
    params: z.object({
      id: z.coerce.number().int().positive(),
    }),

    body: z
      .object({
        attribute_name: z
          .string("El nombre del atributo es requerido")
          .regex(
            /^[a-zA-Z0-9 \-]+$/u,
            "Solo se permiten caracteres alfanumericos, guiones y espacios"
          )
          .min(1, "El nombre no puede estar vacío")
          .max(32, "Máximo 32 caracteres")
          .optional(),

        attribute_description: z
          .string("La descripción del atributo debe ser texto")
          .max(256, "Máximo 256 caracteres")
          .optional(),
      })

      // Evita que se envíe un body vacío
      .refine(
        (data) => Object.keys(data).length > 0,
        "Debes enviar al menos un campo para actualizar"
      ),
  });

  // DELETE
  deleteServiceOptionAttributeSchema = z.object({
    params: z.object({
      id: z.coerce.number().int().positive(),
    }),
  });
}
