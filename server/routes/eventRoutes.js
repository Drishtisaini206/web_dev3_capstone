const express = require("express");
const Event = require("../models/Event");
const { protect, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

// GET /api/events?search=&category=
router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { venue: regex }, { description: regex }];
    }

    const events = await Event.find(filter)
      .populate("organizer", "name email")
      .sort({ date: 1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

// GET /api/events/:id
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name email");
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: "Invalid event ID" });
  }
});

// POST /api/events (Organizer only)
router.post("/", protect, authorizeRoles("organizer"), async (req, res) => {
  try {
    const { title, description, category, venue, date, price, totalSeats } = req.body;

    if (!title || !description || !category || !venue || !date || price === undefined || !totalSeats) {
      return res.status(400).json({ message: "All event fields are required" });
    }
    if (Number(totalSeats) < 1 || Number(price) < 0) {
      return res.status(400).json({ message: "Invalid price or seat count" });
    }

    const seats = Number(totalSeats);
    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      venue: venue.trim(),
      date: new Date(date),
      price: Number(price),
      totalSeats: seats,
      availableSeats: seats,
      organizer: req.user.id,
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to create event" });
  }
});

// PUT /api/events/:id (Organizer owner only)
router.put("/:id", protect, authorizeRoles("organizer"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only update your own events" });
    }

    const fields = ["title", "description", "category", "venue", "date", "price"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = field === "date" ? new Date(req.body[field]) : req.body[field];
      }
    });

    if (req.body.totalSeats !== undefined) {
      const newTotal = Number(req.body.totalSeats);
      const bookedCount = event.totalSeats - event.availableSeats;
      if (newTotal < bookedCount) {
        return res.status(400).json({ message: "Total seats cannot be less than already booked tickets" });
      }
      event.totalSeats = newTotal;
      event.availableSeats = newTotal - bookedCount;
    }

    const updated = await event.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to update event" });
  }
});

// DELETE /api/events/:id (Organizer owner only)
router.delete("/:id", protect, authorizeRoles("organizer"), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own events" });
    }

    await event.deleteOne();
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete event" });
  }
});

module.exports = router;