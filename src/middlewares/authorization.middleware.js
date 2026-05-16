import { buildResponse } from "../utils/response.util.js";

export const AuthorizationMiddleware = (requiredPermission) => {
    return (req, res, next) => {
        try {
            if (!req.user || !req.user.permissions) {
                const response = buildResponse(403, "Forbidden. No permissions found.", []);
                return res.status(response.status).json(response);
            }

            if (!req.user.permissions.includes(requiredPermission)) {
                const response = buildResponse(403, `Forbidden. Missing permission: ${requiredPermission}`, []);
                return res.status(response.status).json(response);
            }

            next();
        } catch (error) {
            const response = buildResponse(500, "Internal server error during authorization.", []);
            return res.status(response.status).json(response);
        }
    };
};
