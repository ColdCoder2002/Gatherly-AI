import express from "express";
import { verifyPayment, paymentWebhook } from "../controllers/payment.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { verifyPaymentSchema } from "../schemas/order.schema.js";

const router = express.Router();

router.post("/verify", verifyJWT, validate(verifyPaymentSchema), verifyPayment);

router.post("/webhook", paymentWebhook);

export default router
