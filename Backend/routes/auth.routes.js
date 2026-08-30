import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js"
import { registerSchema, loginSchema } from "../schemas/auth.schema.js";
import { register, login, logout } from "../controllers/auth.controller.js";


const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/logout", verifyJWT, logout);


export default router