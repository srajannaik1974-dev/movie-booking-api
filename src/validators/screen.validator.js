import { z } from "zod";

export const createScreenSchema = z.object({
    name: z.string().min(1, "Screen name is required"),
    screenNumber: z.number().int().positive(
        "Screen number must be positive"
    )
});