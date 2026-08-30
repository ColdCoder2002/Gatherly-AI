import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string({ required_error: "Name is required" })
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name too long"),
    

    email: z
        .string({ required_error: "Email is required" })
        .email("Invalid email format"),
    
    password: z
        .string({ required_error: "Password is required" })
        .min(8, "Password must be at least 8 character"),
    
    role: z
        .enum(["attendee", "organizer"],
            { errorMap: () => ({ message: "Role must be attendee or organizer" }) })
        .default("attendee"),
    
})


export const loginSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .email("Invalid email format"),
    
    password: z
        .string({ required_error: "Password is required" })
        .min(8, "Password must be at least 8 character"),
})


export const forgotPasswordSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .email("Invalid email format"),
})


export const resetPasswordSchema = z.object({
    password: z
        .string({ required_error: "Password is required" })
        .min(8, "Password must be at least 8 character"),
})