import prisma from "../config/database.js";
import { createTheatreSchema } from "../validators/theatre.validator.js";

export const createTheatre = async (req, res) => {
    try {
        // Validate incoming data
        const validation = createTheatreSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        // Create theatre in database
        const theatre = await prisma.theatre.create({
            data: validation.data
        });

        return res.status(201).json({
            success: true,
            message: "Theatre created successfully",
            theatre
        });

    } catch (error) {
        console.error("Create theatre error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const getAllTheatres = async (req, res) => {
    try {
        const theatres = await prisma.theatre.findMany({
            include: {
                screens: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            count: theatres.length,
            theatres
        });

    } catch (error) {
        console.error("Get theatres error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};