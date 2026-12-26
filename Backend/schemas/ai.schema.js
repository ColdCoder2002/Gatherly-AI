import { z } from "zod";
import { EVENT_CATEGORIES } from "./event.schema.js";

export const generateDescriptionSchema = z.object({
    title: z.string({ error: "Add a title first" }).trim().min(3, "Add a title first").max(120),
    category: z.enum(EVENT_CATEGORIES),
    venue: z.string().trim().max(200).optional(),
    notes: z.string().trim().max(1000).optional(),
});
