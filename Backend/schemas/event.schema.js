import { z } from "zod";

export const EVENT_CATEGORIES = ["tech", "music", "sports", "college", "corporate", "other"];

const requiredText = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

const eventFields = z.object({
  title: requiredText("Title", 120),
  description: requiredText("Description", 5000),
  date: z.coerce.date({ error: "A valid start date is required" }),
  endDate: z.coerce.date({ error: "A valid end date is required" }),

  venue: z.object(
    {
      name: requiredText("Venue name", 120),
      address: requiredText("Venue address", 300),
      city: requiredText("City", 80),
      location: z
        .object({
          type: z.literal("Point").default("Point"),
          coordinates: z.tuple([
            z.coerce.number().min(-180).max(180),
            z.coerce.number().min(-90).max(90),
          ]),
        })
        .optional(),
    },
    { error: "Venue is required" },
  ),

  category: z.enum(EVENT_CATEGORIES, { error: "Choose a valid category" }),
  capacity: z.coerce.number({ error: "Capacity is required" }).int().positive().max(1000000),
});

const endsAfterStart = [
  (event) => event.endDate > event.date,
  { path: ["endDate"], message: "End date must be after the start date" },
];

export const eventSchema = eventFields.refine(...endsAfterStart);

// Edits always send the full form; only the cancel action is extra.
export const updateEventSchema = eventFields
  .extend({ status: z.enum(["upcoming", "cancelled"]).optional() })
  .refine(...endsAfterStart);

export const publishSchema = z.object({ isPublished: z.boolean() });

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(12);
const optionalText = z.string().trim().max(100).optional();

export const listEventsQuery = z.object({
  page,
  limit,
  city: optionalText,
  category: z.enum(EVENT_CATEGORIES).optional().or(z.literal("").transform(() => undefined)),
  search: optionalText,
});

export const nearbyQuery = z.object({
  lng: z.coerce.number({ error: "lng is required" }).min(-180).max(180),
  lat: z.coerce.number({ error: "lat is required" }).min(-90).max(90),
  // Kilometres
  radius: z.coerce.number().positive().max(500).default(25),
});
