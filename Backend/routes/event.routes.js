import express from 'express';

import {
    createEvent,
    getAllEvents,
    getEventById
} from "../controllers/event.controller.js";
import { isOrganizer, verifyJWT } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { eventSchema } from '../schemas/event.schema.js';


const router = express.Router();

router.post('/', verifyJWT, isOrganizer, upload.single('banner'), validate(eventSchema), createEvent);

router.get('/', getAllEvents);

router.get('/:id', getEventById);


export default router