import { z } from "zod";

export const eventSchema = z.object({
  title: z.string({ required_error: "Title is required" }),

  description: z.string({ required_error: "Description is required" }),

  date: z.coerce.date({ required_error: "Date is required" }),

  endDate: z.coerce.date({ required_error: "End Date is required" }),

  venue: z.object({
    name: z.string({ required_error: "Venue name is required" }),
    address: z.string({ required_error: "Venue address is required" }),
    city: z.string({ required_error: "Venue city is required" }),
    location: z.object({
      type: z.string(),
      coordinates: z.array(z.coerce.number()).length(2),
    }),
  }),

  category: z.enum([
    "tech",
    "music",
    "sports",
    "college",
    "corporate",
    "other",
  ]),

  capacity: z.coerce
    .number({ required_error: "Capacity is required" })
    .positive(),
});
