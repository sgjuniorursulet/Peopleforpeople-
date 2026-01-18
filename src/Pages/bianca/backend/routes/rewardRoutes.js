const express = require("express");
const router = express.Router();
const RewardRedemption = require("../model/RewardRedemption");
const Appointment = require("../model/Appointment");
const EventRegistration = require("../model/EventRegistration");
const { protect, onlyPerson } = require("../middleware/authMiddleware");

const POINTS_PER_APPOINTMENT = 35;

const sumField = async (model, match, field) => {
    const result = await model.aggregate([
        { $match: match },
        { $group: { _id: null, total: { $sum: field } } },
    ]);
    return result.length ? result[0].total : 0;
};

router.get("/redemptions", protect, async (req, res) => {
    try {
        const redemptions = await RewardRedemption.find({ user: req.user._id })
            .sort({ createdAt: -1 });
        res.json(redemptions);
    } catch (error) {
        res.status(500).json({ message: "Error fetching redemptions" });
    }
});

router.post("/redemptions", protect, onlyPerson, async (req, res) => {
    try {
        const { rewardId, title, cost } = req.body;
        if (!rewardId || !title || !cost) {
            return res.status(400).json({ message: "Missing redemption data" });
        }

        const completedAppointments = await Appointment.countDocuments({
            user: req.user._id,
            status: "Completed",
        });
        const appointmentPoints = completedAppointments * POINTS_PER_APPOINTMENT;

        const eventPoints = await sumField(
            EventRegistration,
            { user: req.user._id },
            "$points"
        );

        const spentPoints = await sumField(
            RewardRedemption,
            { user: req.user._id },
            "$cost"
        );

        const balance = appointmentPoints + eventPoints - spentPoints;

        if (cost > balance) {
            return res.status(400).json({ message: "Not enough points" });
        }

        const redemption = await RewardRedemption.create({
            user: req.user._id,
            rewardId,
            title,
            cost,
        });

        res.status(201).json(redemption);
    } catch (error) {
        res.status(400).json({ message: "Could not redeem reward" });
    }
});

module.exports = router;
