import express from "express";
import {
    createMovie,
    getAllMovies,
    getMovieById,
    updateMovie,
    deleteMovie
} from "../controllers/movie.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = express.Router();

// Anyone can view all active movies
router.get("/", getAllMovies);
router.get("/:id", getMovieById);
router.put("/:id", protect, authorize("ADMIN"), updateMovie);
router.delete("/:id", protect, authorize("ADMIN"), deleteMovie);

// Only authenticated admins can create movies
router.post("/", protect, authorize("ADMIN"), createMovie);

export default router;