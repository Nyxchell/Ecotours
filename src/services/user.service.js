import { prisma } from "../databases/prisma.database.js";
import { buildResponse } from "../utils/response.util.js";

export const UserServices = {
  getUserByEmail: async (email) => {
    try {
      const user = await prisma.user.findUnique({
        where: {
          email,
        },
      });
      if (!user) {
        return buildResponse(404, "User not found", []);
      }
      return buildResponse(200, "User found", user);
    } catch (error) {
      console.log(error);
      return buildResponse(500, "Internal server error", []);
    }
  },
};
