import { Request, Response } from "express";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;

    const user = await authService.signup(
        name,
        email,
        password,
        role || "attendee"
    );

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: user
    });
};

const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: result
    });
};

export const authController = {
    signup,
    login
};