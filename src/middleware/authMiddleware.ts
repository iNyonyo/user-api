import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

function authMiddleware(
    request: Request,
    response: Response,
    next: NextFunction
) {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return response.status(401).json({
            message: "Authentication token is required"
        });
    }

    const token = authHeader.slice(7);
    const secret = process.env["JWT_SECRET"];

    if (!secret) {
        return response.status(500).json({
            message: "JWT secret is not configured"
        });
    }

    try {
        jwt.verify(token, secret);
        return next();
    } catch {
        return response.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

export default authMiddleware;