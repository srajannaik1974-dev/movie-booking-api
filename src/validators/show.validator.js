import { z } from "zod";

export const createShowSchema = z.object({
    movieId: z.string().uuid("Invalid movie ID"),
    screenId: z.string().uuid("Invalid screen ID"),
    startTime: z.string().datetime("Invalid start time"),
    endTime: z.string().datetime("Invalid end time"),
    price: z.number().positive("Price must be positive")
}).refine(
    (data) => new Date(data.endTime) > new Date(data.startTime),
    {
        message: "End time must be after start time",
        path: ["endTime"]
    }
);

export const updateShowSchema = z.object({
    startTime: z.string().datetime("Invalid start time").optional(),
    endTime: z.string().datetime("Invalid end time").optional(),
    price: z.number().positive("Price must be positive").optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required"
    }
);
