import { z } from "zod";

export const createMovieSchema = z.object({
    title: z.string().min(1, "Movie title is required"),
    description: z.string().min(1, "Description is required"),
    duration: z.number().int().positive("Duration must be positive"),
    language: z.string().min(1, "Language is required"),
    genre: z.string().min(1, "Genre is required"),
    releaseDate: z.string().datetime("Invalid release date"),
    posterUrl: z.string().url("Invalid poster URL").optional()
});

export const updateMovieSchema = createMovieSchema.partial();