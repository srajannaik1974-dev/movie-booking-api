import prisma from "../config/database.js";
import { createScreenSchema } from "../validators/screen.validator.js";

export const createScreen = async (req, res) => {
    try {
        const { theatreId } = req.params;

        // Validate request body
        const validation = createScreenSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        // Check whether theatre exists
        const theatre = await prisma.theatre.findUnique({
            where: { id: theatreId }
        });

        if (!theatre) {
            return res.status(404).json({
                success: false,
                message: "Theatre not found"
            });
        }

        // Create screen inside the theatre
        const screen = await prisma.screen.create({
            data: {
                ...validation.data,
                theatreId
            }
        });

        return res.status(201).json({
            success: true,
            message: "Screen created successfully",
            screen
        });

    } catch (error) {
        console.error("Create screen error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "This screen number already exists in this theatre"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const getScreensByTheatre = async (req, res) => {
    try {
        const { theatreId } = req.params;

        const theatre = await prisma.theatre.findUnique({
            where: { id: theatreId }
        });

        if (!theatre) {
            return res.status(404).json({
                success: false,
                message: "Theatre not found"
            });
        }

        const screens = await prisma.screen.findMany({
            where: { theatreId },
            orderBy: {
                screenNumber: "asc"
            }
        });

        return res.status(200).json({
            success: true,
            count: screens.length,
            screens
        });

    } catch (error) {
        console.error("Get screens error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};