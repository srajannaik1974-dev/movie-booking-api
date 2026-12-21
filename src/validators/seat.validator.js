import { z } from "zod";

export const createSeatsSchema = z.object({
    seats: z.array(
        z.object({
            seatNumber: z.string().min(1, "Seat number is required"),
            row: z.string().min(1, "Row is required"),
            column: z.number().int().positive("Column must be positive"),
            seatType: z.enum(["REGULAR", "PREMIUM"]).optional()
        })
    ).min(1, "At least one seat is required")
});