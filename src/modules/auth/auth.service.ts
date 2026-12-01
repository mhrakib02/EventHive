
import bcrypt from "bcrypt";
import AppError from "../../utils/appError";
import jwt from "jsonwebtoken";
import { authRepository } from "./auth.repository";
import env from "../../config/env";

const signup = async (
    name: string,
    email: string,
    password: string,
    role: string
) => {
    const existingUser = await authRepository.findUserByEmail(email);

    if (existingUser) {
        throw new AppError("Email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await authRepository.createUser(
        name,
        email,
        hashedPassword,
        role
    );

    return newUser;
};

const login = async (email: string, password: string) => {
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const isPasswordMatched = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordMatched) {
        throw new AppError("Invalid email or password", 401);
    }

    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        env.JWT_SECRET as string,
        {
            expiresIn: env.JWT_EXPIRES_IN as `${number}${"s" | "m" | "h" | "d"}`
        }
    );

    const userInfo = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    return {
        token,
        user: userInfo
    };
};

export const authService = {
    signup,
    login
};
