import { z } from "zod";
import { UserServices } from "../services/user.service.js";
import { prisma } from "../databases/prisma.database.js";
import { buildResponse } from "../utils/response.util.js";

export class AuthValidator {
  registerValidator = z.object({
    body: z.object({
      email: z.email(),
      password: z
        .string()
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .max(32, "La contraseña no puede tener más de 32 caracteres")
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/,
          "La contraseña debe contener al menos una letra minúscula, una letra mayúscula, un número y un carácter especial"
        ),
      client_names: z.string().min(1),
      client_lastnames: z.string().min(1),
      client_identity_document: z
        .string()
        .regex(
          /([V,E]-\d{7,8})/,
          "El documento de identidad solo puede seguir el formato [V,E]-\"12345678\". Con entre 7 y 8 dígitos o J-\"123456789\" con 10 dígitos"
        )
        .or(z.string().regex(/([J]-\d{10})/)),
      client_address: z.string().min(1),
      client_phone: z.string().min(1),
      client_mobile: z.string().min(1),
      afiliate_existing_user: z.boolean().optional(),
    }),
  });

  loginValidator = z.object({
    body: z.object({
      email: z.email(),
      password: z
        .string()
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .max(32, "La contraseña no puede tener más de 32 caracteres")
    }),
  });

  validateIfEmailIsUsedMiddleware = async (req, res, next) => {
    try {
      const { email, afiliate_existing_user } = req.body;

      // Check if User exists
      const userResponse = await UserServices.getUserByEmail(email);
      if (userResponse.status === 200) {
        throw new Error("User already exists");
      }

      // Check if Client exists by email
      const existingClient = await prisma.client.findFirst({
        where: {
          client_email: email,
          deletedAt: null,
        },
      });

      if (existingClient) {
        if (existingClient.user_id) {
          // Should have been caught by User check, but double check
          throw new Error("User already exists for this client");
        }

        if (!afiliate_existing_user) {
          const response = buildResponse(409, "Client already exists with this email", [], {
            code: "CLIENT_EXISTS",
            client_id: existingClient.client_id
          });
          return res.status(response.status).json(response);
        }
      }

      next();
    } catch (error) {
      const response = buildResponse(400, error.message, []);
      res.status(response.status).json(response);
    }
  };
}
