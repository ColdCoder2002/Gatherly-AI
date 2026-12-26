import express from "express";
import {
    createSubscription,
    verifySubscription,
    subscriptionWebhook,
    getMyPlan,
    cancelSubscription,
} from "../controllers/subscription.controller.js";
import { isOrganizer, verifyJWT } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { verifySubscriptionSchema } from "../schemas/subscription.schema.js";

const router = express.Router();

router.post("/create", verifyJWT, isOrganizer, createSubscription);

router.post("/verify", verifyJWT, isOrganizer, validate(verifySubscriptionSchema), verifySubscription);

router.post("/webhook", subscriptionWebhook);

router.get("/my-plan", verifyJWT, isOrganizer, getMyPlan);

router.post("/cancel", verifyJWT, isOrganizer, cancelSubscription);

export default router
