import jwt from "jsonwebtoken";

export const generateToken = (user) => {
    const JWT_SECRET = process.env.JWT_SECRET;
    const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;
    const JWT_ALGORITHM = process.env.JWT_ALGORITHM;

    if (!JWT_SECRET || !JWT_EXPIRES_IN || !JWT_ALGORITHM) {
        throw new Error("JWT configuration is missing");
    }

    const payload = {
        id: user.user_id,
        email: user.email,
    };

    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
        algorithm: JWT_ALGORITHM,
    });
};
