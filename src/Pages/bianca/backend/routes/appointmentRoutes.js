const express = require("express");
const router = express.Router();
const Appointment = require("../model/Appointment");
const { protect, onlyPerson } = require("../middleware/authMiddleware");

router.get("/my", protect, onlyPerson, async (req, res) => {
    try {
        const appointments = await Appointment.find({ user: req.user._id })
            .sort({ createdAt: -1 });
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: "Error fetching appointments" });
    }
});

router.post("/", protect, onlyPerson, async (req, res) => {
    try {
        const { date, time, centerId, donationType, notes } = req.body;
        if (!date || !time || !centerId || !donationType) {
            return res.status(400).json({ message: "Missing required fields" });
        }
        const appointment = await Appointment.create({
            user: req.user._id,
            date,
            time,
            centerId,
            donationType,
            notes: notes || "",
        });
        res.status(201).json(appointment);
    } catch (error) {
        res.status(400).json({ message: "Could not create appointment" });
    }
});

router.patch("/:id", protect, onlyPerson, async (req, res) => {
    try {
        const allowed = ["date", "time", "centerId", "donationType", "notes", "status"];
        const updates = {};
        allowed.forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        });

        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updates,
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        res.json(appointment);
    } catch (error) {
        res.status(400).json({ message: "Could not update appointment" });
    }
});

router.post("/:id/complete", protect, onlyPerson, async (req, res) => {
    try {
        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { status: "Completed" },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        res.json(appointment);
    } catch (error) {
        res.status(400).json({ message: "Could not complete appointment" });
    }
});

router.post("/:id/cancel", protect, onlyPerson, async (req, res) => {
    try {
        const appointment = await Appointment.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { status: "Cancelled" },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        res.json(appointment);
    } catch (error) {
        res.status(400).json({ message: "Could not cancel appointment" });
    }
});

module.exports = router;
