import { z } from "zod";

export class ServiceOptionValidator {
  createServiceOptionSchema = z.object({
    body: z.object({
      service_option_name: z
        .string()
        .min(1)
        .max(64)
        .regex(
          /^[a-zA-Z0-9_\-\s.]+$/,
          "El nombre debe contener solo letras, números, guiones, espacios y puntos."
        ),
      service_option_description: z.string().max(4096).optional(),
      service_policy: z.string().max(4096).optional(),
      service_id: z
        .number()
        .min(1, "El ID del servicio debe ser al menos 1.")
        .or(
          z
            .string()
            .regex(/^[0-9]+$/)
            .refine(
              (value) => {
                Number(value) > 0;
              },
              { message: "El ID del servicio debe ser al menos 1." }
            )
        ),
      provider_id: z
        .number()
        .min(1, "El ID del proveedor debe ser al menos 1.")
        .or(
          z
            .string()
            .regex(/^[0-9]+$/)
            .refine(
              (value) => {
                Number(value) > 0;
              },
              { message: "El ID del servicio debe ser al menos 1." }
            )
        ),
      // 32 digits, 3 decimals
      sell_price: z
        .number()
        .min(0, "El precio debe ser al menos 0.")
        .max(
          99999999999999999999999999999999.999,
          "El precio debe tener hasta 3 decimales."
        )
        .refine(
          (value) => value % 1 === 0 || value.toFixed(3) === value.toString(),
          "El precio debe tener hasta 3 decimales."
        ),
    }),
  });

  findAllServiceOptionSchema = z.object({
    query: z.object({
      page: z
        .string()
        .regex(/^[0-9]+$/, "La página debe ser un número.")
        .optional(),
      limit: z
        .string()
        .regex(/^[0-9]+$/, "El límite debe ser un número.")
        .optional(),
      search: z.string().optional(),
      service_option_name: z.string().optional(),
      service_option_description: z.string().optional(),
      provider_id: z
        .string()
        .regex(/^[0-9]+$/, "El ID del proveedor debe ser un número.")
        .optional(),
      service_id: z
        .string()
        .regex(/^[0-9]+$/, "El ID del servicio debe ser un número.")
        .optional(),
    }),
  });

  updateServiceOptionSchema = z.object({
    body: z.object({
      service_option_name: z
        .string()
        .min(1)
        .max(64)
        .regex(
          /^[a-zA-Z0-9_\-\s.]+$/,
          "El nombre debe contener solo letras, números, guiones, espacios y puntos."
        ).optional(),
      service_option_description: z.string().max(4096).optional(),
      service_policy: z.string().max(4096).optional(),
      service_id: z
        .number()
        .min(1, "El ID del servicio debe ser al menos 1.")
        .or(
          z
            .string()
            .regex(/^[0-9]+$/)
            .refine(
              (value) => {
                Number(value) > 0;
              },
              { message: "El ID del servicio debe ser al menos 1." }
            )
        ).optional(),
      provider_id: z
        .number()
        .min(1, "El ID del proveedor debe ser al menos 1.")
        .or(
          z
            .string()
            .regex(/^[0-9]+$/)
            .refine(
              (value) => {
                Number(value) > 0;
              },
              { message: "El ID del servicio debe ser al menos 1." }
            )
        ).optional(),
      // 32 digits, 3 decimals
      sell_price: z
        .number()
        .min(0, "El precio debe ser al menos 0.")
        .max(
          99999999999999999999999999999999.999,
          "El precio debe tener hasta 3 decimales."
        )
        .refine(
          (value) => value % 1 === 0 || value.toFixed(3) === value.toString(),
          "El precio debe tener hasta 3 decimales."
        ).optional(),
    }),
  });

  idSchema = z.object({
    params: z.object({
      id: z.string().regex(/^[0-9]+$/, "El ID debe ser un número."),
    }),
  });

  addAttributeSchema = z.object({
    params: z.object({
      id: z.string().regex(/^[0-9]+$/, "El ID de la opción de servicio debe ser un número."),
      attribute_id: z
        .string()
        .regex(/^[0-9]+$/, "El ID del atributo debe ser un número."),
    }),
    body: z.object({
      attribute_value: z.string().min(1, "El valor del atributo es requerido."),
    }),
  });

  updateAttributeSchema = z.object({
    params: z.object({
      id: z.string().regex(/^[0-9]+$/, "El ID de la opción de servicio debe ser un número."),
      attribute_id: z
        .string()
        .regex(/^[0-9]+$/, "El ID del atributo debe ser un número."),
    }),
    body: z.object({
      attribute_value: z.string().min(1, "El valor del atributo es requerido."),
    }),
  });

  deleteAttributeSchema = z.object({
    params: z.object({
      id: z.string().regex(/^[0-9]+$/, "El ID de la opción de servicio debe ser un número."),
      attribute_id: z
        .string()
        .regex(/^[0-9]+$/, "El ID del atributo debe ser un número."),
    }),
  });
}
