import { Request, Response, NextFunction } from "express";
import AppError from "../utils/appError";

const errorMiddleware = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            errors: []
        });
    } else {
        
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            errors: []
        });
    }
};

export default errorMiddleware;