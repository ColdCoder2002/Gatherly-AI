import { z } from 'zod';

export const eventSchema = z.object({
    title: z.string({ required_error: "Title is required" }),

    description: z.string({ required_error: "Description is required" }),
    
    date: z.date({ required_error: "Date is required and must be valid" }),
    
    endDate: z.date({ required_error: "End-Date is required and must be valid" }),

    venue: z.object({
        name: z.string({ required_error: "Venue name is required" }),
        
        address: z.string({ required_error: "Venue address is required" }),
        
        city: z.string({ required_error: "Venue city is required" }),
        
        location: z.object({
            type: z.string(),
            coordinates: z.tuple([
                z.number(),
                z.number()
            ])
        })
    }),

    category: z.enum(['tech', 'music', 'sports', 'college', 'corporate', 'other']).default('other'),

    capacity: z.number({required_error:"Must be positive"}).positive()
})