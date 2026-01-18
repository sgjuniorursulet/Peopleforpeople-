const express = require("express");
const router = express.Router();
const Event = require("../model/Event");
const EventRegistration = require("../model/EventRegistration");
const { protect, onlyPerson } = require("../middleware/authMiddleware");

const defaultEvents = [
    {
        title: "City Blood Drive Marathon",
        date: "2026-02-05",
        time: "09:00",
        location: "Central Hospital Atrium",
        category: "Blood Drive",
        capacity: 120,
        registered: 62,
        description:
            "A full day of scheduled blood donations with medical staff on site.",
        organizer: "Central Hospital",
        points: 35,
    },
    {
        title: "Warmth for Winter Packing Day",
        date: "2026-02-18",
        time: "10:30",
        location: "Red Cross Center",
        category: "Shelter Support",
        capacity: 60,
        registered: 28,
        description:
            "Sort and pack clothing kits for families in emergency housing.",
        organizer: "People for People",
        points: 25,
    },
    {
        title: "Community Food Rescue Day",
        date: "2026-03-02",
        time: "08:00",
        location: "Riverside Market",
        category: "Food",
        capacity: 80,
        registered: 51,
        description:
            "Help collect surplus food and deliver it to neighborhood pantries.",
        organizer: "Green Table NGO",
        points: 30,
    },
    {
        title: "River Clean Up and Health Walk",
        date: "2026-03-15",
        time: "11:00",
        location: "Elm Park Gate A",
        category: "Environment",
        capacity: 90,
        registered: 47,
        description:
            "Join volunteers to clean the river path and raise health awareness.",
        organizer: "City Volunteers",
        points: 20,
    },
    {
        title: "Spring Kids Care Festival",
        date: "2026-04-03",
        time: "16:00",
        location: "Community Hall",
        category: "Children",
        capacity: 150,
        registered: 102,
        description: "Family friendly fundraiser with games and care packages.",
        organizer: "Bright Futures",
        points: 25,
    },
    {
        title: "Health Awareness Pop Up",
        date: "2026-04-22",
        time: "09:30",
        location: "Union Square",
        category: "Health",
        capacity: 70,
        registered: 33,
        description:
            "Support free screenings and help guide visitors to resources.",
        organizer: "Community Clinic",
        points: 30,
    },
];

router.get("/", async (req, res) => {
    try {
        const count = await Event.countDocuments();
        if (count === 0) {
            await Event.insertMany(defaultEvents);
        }
        const events = await Event.find().sort({ date: 1, time: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching events",
            error: error.message,
        });
    }
});

router.post("/seed", async (req, res) => {
    try {
        await Event.deleteMany({});
        const events = await Event.insertMany(defaultEvents);
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: "Could not seed events" });
    }
});

router.get("/my-registrations", protect, async (req, res) => {
    try {
        const registrations = await EventRegistration.find({ user: req.user._id })
            .populate("event")
            .sort({ createdAt: -1 });
        res.json(registrations);
    } catch (error) {
        res.status(500).json({ message: "Error fetching registrations" });
    }
});

router.post("/:id/register", protect, onlyPerson, async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });

        if (event.registered >= event.capacity) {
            return res.status(400).json({ message: "Event full" });
        }

        const existing = await EventRegistration.findOne({
            user: req.user._id,
            event: event._id,
        });
        if (existing) {
            return res.status(400).json({ message: "Already registered" });
        }

        const registration = await EventRegistration.create({
            user: req.user._id,
            event: event._id,
            points: event.points,
        });

        await Event.findByIdAndUpdate(event._id, { $inc: { registered: 1 } });

        res.status(201).json(registration);
    } catch (error) {
        res.status(400).json({ message: "Could not register" });
    }
});

router.delete("/:id/register", protect, onlyPerson, async (req, res) => {
    try {
        const registration = await EventRegistration.findOneAndDelete({
            user: req.user._id,
            event: req.params.id,
        });

        if (!registration) {
            return res.status(404).json({ message: "Registration not found" });
        }

        await Event.findByIdAndUpdate(req.params.id, { $inc: { registered: -1 } });

        res.json({ message: "Registration removed" });
    } catch (error) {
        res.status(400).json({ message: "Could not remove registration" });
    }
});

module.exports = router;
