import express from "express";
import {
    createTheatre,
    getAllTheatres
} from "../controllers/theatre.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import {
    createScreen,
    getScreensByTheatre
} from "../controllers/screen.controller.js";
import {
    createSeats,
    getSeatsByScreen
} from "../controllers/seat.controller.js";const router = express.Router();

// Only authenticated admins can create theatres

// Anyone can view theatres
router.get("/", getAllTheatres);
router.post("/", protect, authorize("ADMIN"), createTheatre);
router.post(
    "/:theatreId/screens",
    protect,
    authorize("ADMIN"),
    createScreen
);
router.post(
    "/screens/:screenId/seats",
    protect,
    authorize("ADMIN"),
    createSeats
);
router.get("/:theatreId/screens", getScreensByTheatre);
router.get(
    "/screens/:screenId/seats",
    getSeatsByScreen
);

export default router;