import prisma from "../config/database.js";
import {
    createMovieSchema,
    updateMovieSchema
} from "../validators/movie.validator.js";

export const createMovie = async (req, res) => {
    try {
        // Validate incoming movie data
        const validation = createMovieSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        // Insert movie into database
        const movie = await prisma.movie.create({
            data: validation.data
        });

        return res.status(201).json({
            success: true,
            message: "Movie created successfully",
            movie
        });

        

    } catch (error) {
        console.error("Create movie error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const getAllMovies = async (req, res) => {
    try {
        const movies = await prisma.movie.findMany({
            where: {
                isActive: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            count: movies.length,
            movies
        });

    } catch (error) {
        console.error("Get movies error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const getMovieById = async (req, res) => {
    try {
        const { id } = req.params;

        const movie = await prisma.movie.findUnique({
            where: {
                id: id
            }
        });

        if (!movie || !movie.isActive) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        return res.status(200).json({
            success: true,
            movie
        });

    } catch (error) {
        console.error("Get movie error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const updateMovie = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate incoming data
        const validation = updateMovieSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        // Check whether movie exists
        const existingMovie = await prisma.movie.findUnique({
            where: { id }
        });

        if (!existingMovie || !existingMovie.isActive) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        // Update movie
        const updatedMovie = await prisma.movie.update({
            where: { id },
            data: validation.data
        });

        return res.status(200).json({
            success: true,
            message: "Movie updated successfully",
            movie: updatedMovie
        });

    } catch (error) {
        console.error("Update movie error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const deleteMovie = async (req, res) => {
    try {
        const { id } = req.params;

        const existingMovie = await prisma.movie.findUnique({
            where: { id }
        });

        if (!existingMovie || !existingMovie.isActive) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        const deletedMovie = await prisma.movie.update({
            where: { id },
            data: {
                isActive: false
            }
        });

        return res.status(200).json({
            success: true,
            message: "Movie deleted successfully",
            movie: deletedMovie
        });

    } catch (error) {
        console.error("Delete movie error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};