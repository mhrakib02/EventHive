
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import env from "../config/env";
declare module "express-serve-static-core" {
    interface Request {
        user?: {
            id: number;
            role: "attendee" | "organizer";
        };
     }
    }
const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
                errors: []
            });
            return;
        }
        const token = authHeader.startsWith("Bearer ")
            ? authHeader.split(" ")[1]
            : authHeader;

        if (!token) {
            res.status(401).json({
                success: false,
                message: "Invalid token",
                errors: []
            });
            return;
        }
        const decoded = jwt.verify(token, env.JWT_SECRET as string);

        req.user = decoded as {
            id: number;
            role: "attendee" | "organizer";
        };

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Invalid or expired token",
            errors: []
        });
    }
};

export const authorizeRole = (
    ...roles: ("attendee" | "organizer")[]
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
                errors: []
            });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action",
                errors: []
            });
            return;
        }

        next();
    };
};


export default authMiddleware;
