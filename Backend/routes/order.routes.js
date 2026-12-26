import express from "express";
import { createOrder, getMyTickets, getTicketById, downloadTicket } from "../controllers/order.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { createOrderSchema } from "../schemas/order.schema.js";

const router = express.Router();

router.post("/orders/create", verifyJWT, validate(createOrderSchema), createOrder);

router.get("/tickets/my-tickets", verifyJWT, getMyTickets);

router.get("/tickets/:id", verifyJWT, getTicketById);

router.get("/tickets/:id/download", verifyJWT, downloadTicket);

export default router
