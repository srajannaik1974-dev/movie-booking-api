import { z } from "zod";

export const createTheatreSchema = z.object({
    name: z.string().min(2, "Theatre name must contain at least 2 characters"),
    address: z.string().min(5, "Address must contain at least 5 characters"),
    city: z.string().min(2, "City is required")
});