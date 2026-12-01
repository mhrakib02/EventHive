
import { z } from "zod";

const signupValidation = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
    role: z.enum(["attendee", "organizer"]).optional()
});

const loginValidation = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required")
});

export const authValidation = {
    signupValidation,
    loginValidation
};
