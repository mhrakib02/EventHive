
import { Router } from "express";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";

const router = Router();

router.post("/signup", (req, res, next) => {
    const result = authValidation.signupValidation.safeParse(req.body);

    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
        }));

        res.status(400).json({
            success: false,
            message: "Validation Error",
            errors
        });
        return;
    }

    req.body = result.data;
    next();
}, authController.signup);

router.post("/login", (req, res, next) => {
    const result = authValidation.loginValidation.safeParse(req.body);

    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
        }));

        res.status(400).json({
            success: false,
            message: "Validation Error",
            errors
        });
        return;
    }

    req.body = result.data;
    next();
}, authController.login);

export default router;
