import jwt from "jsonwebtoken";
import { prisma } from "../databases/prisma.database.js";
import { buildResponse } from "../utils/response.util.js";

export const JwtMiddleware = () => {
  return async (req, res, next) => {
    try {
      if (!req.headers.authorization) {
        const response = buildResponse(401, "Unauthorized. No token provided.", []);
        return res.status(response.status).json(response);
      }
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await prisma.user.findUnique({
        where: { user_id: decoded.id },
        include: {
          user_role: {
            include: {
              role: {
                include: {
                  role_permission: {
                    include: {
                      permission: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      if (!user) {
        const response = buildResponse(401, "Unauthorized. User not found.", []);
        return res.status(response.status).json(response);
      }

      // Flatten permissions
      const permissions = new Set();
      user.user_role.forEach(ur => {
        ur.role.role_permission.forEach(rp => {
          permissions.add(rp.permission.permission_name);
        });
      });

      req.user = {
        ...user,
        permissions: Array.from(permissions)
      };

      next();
    } catch (error) {
      console.log(error);
      const response = buildResponse(401, "Unauthorized. Invalid or expired token.", []);
      return res.status(response.status).json(response);
    }
  };
};
