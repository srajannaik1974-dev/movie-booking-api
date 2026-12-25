import express from "express";

import {
    getAvailableSeats,
    holdSeats,
    createBooking,
    getMyBookings
} from "../controllers/booking.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();
// Get logged-in customer's booking history
router.get("/my-bookings", protect, getMyBookings);

// Get available seats
router.get("/shows/:showId/seats", getAvailableSeats);

// Hold seats for 5 minutes
router.post("/shows/:showId/hold", protect, holdSeats);

// Create booking
router.post("/", protect, createBooking);

export default router;