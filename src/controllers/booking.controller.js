
import prisma from "../config/database.js";
import { holdSeatsSchema } from "../validators/booking.validator.js";
import { createBookingSchema } from "../validators/booking.validator.js";
export const getAvailableSeats = async (req, res) => {
    try {
        const { showId } = req.params;

        const now = new Date();
// Mark expired pending bookings as EXPIRED
await prisma.booking.updateMany({
    where: {
        showId,
        status: "PENDING",
        OR: [
            { expiresAt: { lte: now } },
            { expiresAt: null }
        ]
    },
    data: {
        status: "EXPIRED"
    }
});
        const show = await prisma.show.findUnique({
            where: { id: showId },
            include: {
                screen: {
                    include: {
                        seats: {
                            include: {
                                seatHolds: {
                                    where: {
                                        showId,
                                        expiresAt: {
                                            gt: now
                                        }
                                    }
                                },
                                bookingSeats: {
                                    where: {
                                        booking: {
    showId,
    OR: [
        {
            status: "CONFIRMED"
        },
        {
            status: "PENDING",
            expiresAt: {
                gt: now
            }
        }
    ]
}
                                    }
                                }
                            }
                        }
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

        const seats = show.screen.seats.map((seat) => {
            let status = "AVAILABLE";

            if (seat.bookingSeats.length > 0) {
                status = "BOOKED";
            } else if (seat.seatHolds.length > 0) {
                status = "HELD";
            }

            return {
                id: seat.id,
                seatNumber: seat.seatNumber,
                row: seat.row,
                column: seat.column,
                seatType: seat.seatType,
                status
            };
        });

        return res.status(200).json({
            success: true,
            showId,
            count: seats.length,
            seats
        });

    } catch (error) {
        console.error("Get available seats error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const holdSeats = async (req, res) => {
    try {
        const { showId } = req.params;

        // Validate selected seats
        const validation = holdSeatsSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        const { seatIds } = validation.data;
        const userId = req.user.userId;

        // Check whether show exists
        const show = await prisma.show.findUnique({
            where: { id: showId }
        });

        if (!show) {
            return res.status(404).json({
                success: false,
                message: "Show not found"
            });
        }

        const now = new Date();
        const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

        // Check selected seats belong to this show's screen
        const seats = await prisma.seat.findMany({
            where: {
                id: { in: seatIds },
                screenId: show.screenId
            }
        });

        if (seats.length !== seatIds.length) {
            return res.status(400).json({
                success: false,
                message: "One or more seats are invalid"
            });
        }

        // Remove expired holds for selected seats
        await prisma.seatHold.deleteMany({
            where: {
                showId,
                seatId: { in: seatIds },
                expiresAt: { lte: now }
            }
        });

        // Check whether seats are already booked
        const bookedSeats = await prisma.bookingSeat.findMany({
    where: {
        seatId: { in: seatIds },
        booking: {
            showId,
            OR: [
                {
                    status: "CONFIRMED"
                },
                {
                    status: "PENDING",
                    expiresAt: {
                        gt: now
                    }
                }
            ]
        }
    }
});

        if (bookedSeats.length > 0) {
            return res.status(409).json({
                success: false,
                message: "One or more seats are already booked"
            });
        }

        // Create temporary seat holds
        await prisma.$transaction(
            seatIds.map((seatId) =>
                prisma.seatHold.create({
                    data: {
                        userId,
                        showId,
                        seatId,
                        expiresAt
                    }
                })
            )
        );

        return res.status(201).json({
            success: true,
            message: "Seats held successfully for 5 minutes",
            expiresAt
        });

    } catch (error) {
        console.error("Hold seats error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "One or more seats are already held by another customer"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
export const createBooking = async (req, res) => {
    try {
        const now = new Date();
const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);
        const validation = createBookingSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        const { showId, seatIds } = validation.data;
        const userId = req.user.userId;
      

        const result = await prisma.$transaction(async (tx) => {

            // Check whether show exists
            const show = await tx.show.findUnique({
                where: { id: showId }
            });

            if (!show) {
                throw new Error("SHOW_NOT_FOUND");
            }

            // Check that all seats belong to this show's screen
            const seats = await tx.seat.findMany({
                where: {
                    id: { in: seatIds },
                    screenId: show.screenId
                }
            });

            if (seats.length !== seatIds.length) {
                throw new Error("INVALID_SEATS");
            }
            // Check whether seats are already booked
const bookedSeats = await tx.bookingSeat.findMany({
    where: {
        seatId: { in: seatIds },
        booking: {
            showId,
            OR: [
                {
                    status: "CONFIRMED"
                },
                {
                    status: "PENDING",
                    expiresAt: {
                        gt: now
                    }
                }
            ]
        }
    }
});

if (bookedSeats.length > 0) {
    throw new Error("SEATS_ALREADY_BOOKED");
}

            // Check active seat holds belonging to this customer
            const holds = await tx.seatHold.findMany({
                where: {
                    showId,
                    userId,
                    seatId: { in: seatIds },
                    expiresAt: { gt: now }
                }
            });

            if (holds.length !== seatIds.length) {
                throw new Error("SEATS_NOT_HELD");
            }

            // Calculate booking amount
            const totalAmount = show.price * seatIds.length;

            // Create booking
            const booking = await tx.booking.create({
                data: {
                    userId,
                    showId,
                    totalAmount,
                    status: "PENDING",
                    expiresAt,
                    seats: {
                        create: seatIds.map((seatId) => ({
                            seatId
                        }))
                    }
                },
                include: {
                    seats: {
                        include: {
                            seat: true
                        }
                    }
                }
            });

            // Remove holds after booking creation
            await tx.seatHold.deleteMany({
                where: {
                    showId,
                    userId,
                    seatId: { in: seatIds }
                }
            });

            return booking;
        });

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking: result
        });

    } catch (error) {
        console.error("Create booking error:", error);

        if (error.message === "SHOW_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Show not found"
            });
        }

        if (error.message === "INVALID_SEATS") {
            return res.status(400).json({
                success: false,
                message: "One or more seats are invalid"
            });
        }

        if (error.message === "SEATS_NOT_HELD") {
            return res.status(409).json({
                success: false,
                message: "You must hold all selected seats before booking"
            });
        }
        if (error.message === "SEATS_ALREADY_BOOKED") {
    return res.status(409).json({
        success: false,
        message: "One or more seats are already booked"
    });
}

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
    export const getMyBookings = async (req, res) => {
    try {
        const userId = req.user.userId;

        const bookings = await prisma.booking.findMany({
            where: {
                userId
            },
            include: {
                show: {
                    include: {
                        movie: true,
                        screen: {
                            include: {
                                theatre: true
                            }
                        }
                    }
                },
                seats: {
                    include: {
                        seat: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get my bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
