import { protect } from "./middleware/auth.middleware.js";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import { authorize } from "./middleware/role.middleware.js";
import movieRoutes from "./routes/movie.routes.js";
import theatreRoutes from "./routes/theatre.routes.js";
import showRoutes from "./routes/show.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/shows", showRoutes);


// Main route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Movie Booking API is running!"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/theatres", theatreRoutes);
app.use("/api/bookings", bookingRoutes);

app.get("/api/test-protected", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You accessed a protected route!",
        user: req.user
    });
});

app.get(
    "/api/admin-test",
    protect,
    authorize("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Admin! You have access."
        });
    }
);

export default app;
