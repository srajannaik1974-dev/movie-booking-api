import prisma from "../config/database.js";
import { createSeatsSchema } from "../validators/seat.validator.js";

export const createSeats = async (req, res) => {
    try {
        const { screenId } = req.params;

        // Validate request body
        const validation = createSeatsSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        // Check whether screen exists
        const screen = await prisma.screen.findUnique({
            where: { id: screenId }
        });

        if (!screen) {
            return res.status(404).json({
                success: false,
                message: "Screen not found"
            });
        }

        // Create multiple seats
        const seats = await prisma.seat.createMany({
            data: validation.data.seats.map((seat) => ({
                ...seat,
                screenId
            }))
        });

        return res.status(201).json({
            success: true,
            message: "Seats created successfully",
            count: seats.count
        });

    } catch (error) {
        console.error("Create seats error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "One or more seat numbers already exist in this screen"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const getSeatsByScreen = async (req, res) => {
    try {
        const { screenId } = req.params;

        // Check whether screen exists
        const screen = await prisma.screen.findUnique({
            where: { id: screenId }
        });

        if (!screen) {
            return res.status(404).json({
                success: false,
                message: "Screen not found"
            });
        }

        // Get all seats belonging to this screen
        const seats = await prisma.seat.findMany({
            where: { screenId },
            orderBy: [
                { row: "asc" },
                { column: "asc" }
            ]
        });

        return res.status(200).json({
            success: true,
            count: seats.length,
            seats
        });

    } catch (error) {
        console.error("Get seats error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};