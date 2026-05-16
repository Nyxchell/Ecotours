import { prisma } from "../databases/prisma.database.js";
import { generatePasswordHash, generateSalt, comparePassword } from "../utils/password.util.js";
import { buildResponse } from "../utils/response.util.js";
import { generateToken } from "../utils/jwt.util.js";
import { NotFoundError } from "../utils/errorTypes.util.js";

export const AuthServices = {
  register: async (clientData, userData, afiliateExistingUser) => {
    try {
      const { email, password } = userData;
      const salt = generateSalt();
      const hashedPassword = generatePasswordHash(password, salt);

      const result = await prisma.$transaction(async (prisma) => {
        // 1. Create User
        // Find default role for CLIENT
        const role = await prisma.role.findFirst({
          where: { role_name: "CLIENT" }
        });

        if (!role) {
          throw new Error("Default role 'CLIENT' not found");
        }

        const newUser = await prisma.user.create({
          data: {
            email,
            password_salt: salt,
            password: hashedPassword,
            user_role: {
              create: [{ role_id: role.role_id }]
            }
          },
        });

        // 2. Handle Client
        let client;
        if (afiliateExistingUser) {
          // Update existing client
          client = await prisma.client.findFirst({
            where: { client_email: email, deletedAt: null }
          });
          if (!client) {
            throw new NotFoundError("Client not found");
          }
          client = await prisma.client.update({
            where: { client_id: client.client_id },
            data: { user_id: newUser.user_id }
          });
        } else {
          // Create new client
          client = await prisma.client.create({
            data: {
              ...clientData,
              client_email: email, // Ensure email matches
              user_id: newUser.user_id
            }
          });
        }

        return client;
      });

      return buildResponse(201, "User and Client registered successfully", result);
    } catch (error) {
      console.log(error);
      return buildResponse(500, "Internal server error", error.message);
    }
  },
  login: async (email, password) => {
    try {
      const user = await prisma.user.findUnique({
        where: {
          email,
        },
      });
      if (!user) {
        return buildResponse(404, "User not found", []);
      }
      const isPasswordValid = comparePassword(password, user.password, user.password_salt);
      if (!isPasswordValid) {
        return buildResponse(401, "Invalid email or password", []);
      }
      const token = generateToken(user);
      return buildResponse(200, "User logged in successfully", { token });
    } catch (error) {
      console.log(error);
      return buildResponse(500, "Internal server error", []);
    }
  },
};
