import { z } from "zod";

const email = z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email format");

// bcrypt only reads the first 72 bytes, so longer passwords are rejected up front.
const password = z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters");

export const registerSchema = z.object({
    name: z
        .string({ error: "Name is required" })
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name too long"),
    email,
    password,
    role: z
        .enum(["attendee", "organizer"], { error: "Role must be attendee or organizer" })
        .default("attendee"),
})

export const loginSchema = z.object({
    email,
    password: z.string({ error: "Password is required" }).min(1, "Password is required"),
})

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z.object({ password })
