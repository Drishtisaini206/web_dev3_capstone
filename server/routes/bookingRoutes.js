const express = require("express");
const crypto = require("crypto");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const { protect, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

// POST /api/bookings (Book tickets with atomic seat decrement)
router.post("/", protect, async (req, res) => {
  try {
    const { eventId, ticketsBooked } = req.body;
    const count = Number(ticketsBooked);

    if (!eventId || !count || count < 1) {
      return res.status(400).json({ message: "Valid eventId and ticket count (>= 1) are required" });
    }

    // Atomically check availableSeats >= count and decrement
    const event = await Event.findOneAndUpdate(
      { _id: eventId, availableSeats: { $gte: count } },
      { $inc: { availableSeats: -count } },
      { new: true }
    );

    if (!event) {
      const existingEvent = await Event.findById(eventId);
      if (!existingEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      return res.status(400).json({
        message: `Only ${existingEvent.availableSeats} seat(s) available`,
      });
    }

    const ticketCode = `TKT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const booking = await Booking.create({
      event: event._id,
      user: req.user.id,
      ticketsBooked: count,
      totalAmount: count * event.price,
      status: "confirmed",
      ticketCode,
    });

    const populated = await booking.populate("event", "title venue date price category");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to complete booking" });
  }
});

// GET /api/bookings/my (Logged-in user's bookings)
router.get("/my", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("event", "title venue date price category")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch your bookings" });
  }
});

// PATCH /api/bookings/:id/cancel (Cancel booking & restore seats)
router.patch("/:id/cancel", protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();

    await Event.findByIdAndUpdate(booking.event, {
      $inc: { availableSeats: booking.ticketsBooked },
    });

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: "Failed to cancel booking" });
  }
});

// GET /api/bookings/organizer/events (Organizer's events + summary stats)
router.get("/organizer/events", protect, authorizeRoles("organizer"), async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user.id }).sort({ date: 1 });
    const eventIds = events.map((e) => e._id);
    const bookings = await Booking.find({ event: { $in: eventIds }, status: "confirmed" });

    const statsByEvent = {};
    bookings.forEach((b) => {
      const id = b.event.toString();
      if (!statsByEvent[id]) statsByEvent[id] = { ticketsSold: 0, revenue: 0 };
      statsByEvent[id].ticketsSold += b.ticketsBooked;
      statsByEvent[id].revenue += b.totalAmount;
    });

    const result = events.map((ev) => ({
      ...ev.toObject(),
      ticketsSold: statsByEvent[ev._id.toString()]?.ticketsSold || 0,
      revenue: statsByEvent[ev._id.toString()]?.revenue || 0,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Failed to load organizer dashboard" });
  }
});

// GET /api/bookings/organizer/events/:eventId/attendees
router.get(
  "/organizer/events/:eventId/attendees",
  protect,
  authorizeRoles("organizer"),
  async (req, res) => {
    try {
      const event = await Event.findById(req.params.eventId);
      if (!event) return res.status(404).json({ message: "Event not found" });
      if (event.organizer.toString() !== req.user.id) {
        return res.status(403).json({ message: "Not authorized to view attendees for this event" });
      }

      const attendees = await Booking.find({ event: event._id })
        .populate("user", "name email")
        .sort({ createdAt: -1 });

      res.json({ event, attendees });
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch attendees" });
    }
  }
);

module.exports = router;