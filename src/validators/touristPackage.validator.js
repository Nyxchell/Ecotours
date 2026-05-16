import { fileTypeFromBuffer } from "file-type";
import { z } from "zod";

export class TouristPackageValidator {
  createTouristPackageSchema = z.object({
    body: z.object({
      tourist_package_name: z
        .string()
        .min(1, "El nombre es requerido")
        .max(64, "El nombre no puede tener más de 64 caracteres")
        .regex(
          /^[a-zA-Z0-9_\-\s]+$/,
          "El nombre solo puede contener letras, números, guiones y guiones bajos"
        ),
      tourist_package_description: z
        .string()
        .max(256, "La descripción no puede tener más de 256 caracteres")
        .optional(),
      tourist_package_policy: z
        .string()
        .max(4096, "La política no puede tener más de 4096 caracteres")
        .optional(),
    }),
  });

  getAllTouristPackageSchema = z.object({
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
      tourist_package_name: z.string().optional(),
      tourist_package_description: z.string().optional(),
      search: z.string().optional(),
    }),
  });

  getTouristPackageSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
    }),
  });

  updateTouristPackageSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
    }),
    body: z.object({
      tourist_package_name: z
        .string()
        .min(1, "El nombre es requerido")
        .max(64, "El nombre no puede tener más de 64 caracteres")
        .regex(
          /^[a-zA-Z0-9_\-\s]+$/,
          "El nombre solo puede contener letras, números, guiones y guiones bajos"
        )
        .optional(),
      tourist_package_description: z
        .string()
        .max(256, "La descripción no puede tener más de 256 caracteres")
        .optional(),
      tourist_package_policy: z
        .string()
        .max(4096, "La política no puede tener más de 4096 caracteres")
        .optional(),
    }),
  });

  deleteTouristPackageSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
    }),
  });

  manageServiceSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
    }),
    body: z.object({
      service_id: z
        .number()
        .min(0, "El ID del servicio es requerido")
        .or(z.string().regex(/^[0-9]+$/)),
    }),
  });

  addImageSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
    }),
    files: z
      .object(
        {
          image: z
            .object(
              {
                name: z.string().min(1, "El nombre del archivo es requerido."),
                data: z.instanceof(Buffer),
                size: z
                  .number()
                  .refine(
                    (size) => size <= 5 * 1024 * 1024,
                    "El archivo no debe exceder 5MB."
                  ),
                encoding: z.string(),
                tempFilePath: z.string(),
                truncated: z.boolean(),
                mimetype: z
                  .string()
                  .includes("image/", "El archivo debe ser una imagen"),
                md5: z.string(),
                mv: z.function(),
              },
              "El archivo de imagen es requerido"
            )
            .required(),
        },
        "El archivo de imagen es requerido"
      )
      .refine(
        async (files) => {
          const image = files.image;
          const fileType = await fileTypeFromBuffer(image.data);
          console.log(fileType);
          if (
            !fileType ||
            !fileType.mime ||
            !fileType.mime.startsWith("image/")
          ) {
            return false;
          }

          return true;
        },
        { message: "El archivo debe ser una imagen", path: ["image"] }
      ),
  });

  removeImageSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
      image_uid: z
        .string("El UID de la imagen es requerido")
        .nonempty("El UID de la imagen es requerido"),
    }),
  });

  touristPackageImageUidSchema = z.object({
    params: z.object({
      imageUid: z.string("El UID de la imagen es requerido"),
    }),
  });

  touristPackageIdSchema = z.object({
    params: z.object({
      id: z
        .string("El ID del paquete turístico es requerido")
        .regex(/^[0-9]+$/, "El ID del paquete turístico debe ser un número")
        .or(
          z
            .number("El ID del paquete turístico debe ser un número")
            .min(0, "El ID del paquete turístico debe ser mayor o igual a 0")
        ),
    }),
  });
}
