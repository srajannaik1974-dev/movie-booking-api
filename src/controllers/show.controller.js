import prisma from "../config/database.js";
import {
    createShowSchema,
    updateShowSchema
} from "../validators/show.validator.js";
export const createShow = async (req, res) => {
    try {
        // Validate request body
        const validation = createShowSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        const { movieId, screenId, startTime, endTime, price } = validation.data;

        // Check whether movie exists and is active
        const movie = await prisma.movie.findFirst({
            where: {
                id: movieId,
                isActive: true
            }
        });

        if (!movie) {
            return res.status(404).json({
                success: false,
                message: "Movie not found or inactive"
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

        // Check for overlapping shows on the same screen
        const overlappingShow = await prisma.show.findFirst({
            where: {
                screenId,
                startTime: {
                    lt: new Date(endTime)
                },
                endTime: {
                    gt: new Date(startTime)
                }
            }
        });

        if (overlappingShow) {
            return res.status(409).json({
                success: false,
                message: "This screen already has a show scheduled during this time"
            });
        }

        // Create show
        const show = await prisma.show.create({
            data: {
                movieId,
                screenId,
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                price
            }
        });

        return res.status(201).json({
            success: true,
            message: "Show created successfully",
            show
        });

    } catch (error) {
        console.error("Create show error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getAllShows = async (req, res) => {
    try {
        const shows = await prisma.show.findMany({
            include: {
                movie: true,
                screen: {
                    include: {
                        theatre: true
                    }
                }
            },
            orderBy: {
                startTime: "asc"
            }
        });

        return res.status(200).json({
            success: true,
            count: shows.length,
            shows
        });

    } catch (error) {
        console.error("Get all shows error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getShowById = async (req, res) => {
    try {
        const { id } = req.params;

        const show = await prisma.show.findUnique({
            where: { id },
            include: {
                movie: true,
                screen: {
                    include: {
                        theatre: true
                    }
                }
            }
        });

        if (!show) {
            return res.status(404).json({
                success: false,
                message: "Show not found"
            });
        }

        return res.status(200).json({
            success: true,
            show
        });

    } catch (error) {
        console.error("Get show by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const updateShow = async (req, res) => {
    try {
        const { id } = req.params;

        const validation = updateShowSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        const existingShow = await prisma.show.findUnique({
            where: { id }
        });

        if (!existingShow) {
            return res.status(404).json({
                success: false,
                message: "Show not found"
            });
        }

        const startTime = validation.data.startTime
            ? new Date(validation.data.startTime)
            : existingShow.startTime;

        const endTime = validation.data.endTime
            ? new Date(validation.data.endTime)
            : existingShow.endTime;

        if (endTime <= startTime) {
            return res.status(400).json({
                success: false,
                message: "End time must be after start time"
            });
        }

        const overlappingShow = await prisma.show.findFirst({
            where: {
                id: { not: id },
                screenId: existingShow.screenId,
                startTime: { lt: endTime },
                endTime: { gt: startTime }
            }
        });

        if (overlappingShow) {
            return res.status(409).json({
                success: false,
                message: "Another show is already scheduled during this time"
            });
        }

        const updatedShow = await prisma.show.update({
            where: { id },
            data: validation.data
        });

        return res.status(200).json({
            success: true,
            message: "Show updated successfully",
            show: updatedShow
        });

    } catch (error) {
        console.error("Update show error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const deleteShow = async (req, res) => {
    try {
        const { id } = req.params;

        const existingShow = await prisma.show.findUnique({
            where: { id }
        });

        if (!existingShow) {
            return res.status(404).json({
                success: false,
                message: "Show not found"
            });
        }

        await prisma.show.delete({
            where: { id }
        });

        return res.status(200).json({
            success: true,
            message: "Show deleted successfully"
        });

    } catch (error) {
        console.error("Delete show error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

