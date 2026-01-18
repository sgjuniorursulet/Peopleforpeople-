const express = require("express");
const router = express.Router();
const Donation = require("../model/Donation");
const { protect } = require("../middleware/authMiddleware");

// POST: Create a new donation
router.post("/", protect, async (req, res) => {
    try {
        // expect causeId, type (money/item), amount (if money), itemDescription (if item)
        const { causeId, type, amount, itemDescription } = req.body;

        const donation = await Donation.create({
            donor: req.user._id,
            cause: causeId,
            type,
            amount: type === "money" ? amount : undefined,
            itemDescription: type === "item" ? itemDescription : undefined,
        });

        res.status(201).json(donation);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Donation failed", error: error.message });
    }
});

// GET: My Donations (For User Profile)
router.get("/my-donations", protect, async (req, res) => {
    try {
        const donations = await Donation.find({ donor: req.user._id })
            .populate("cause", "title category") // Get cause details
            .sort({ createdAt: -1 });

        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: "Error fetching donations" });
    }
});

module.exports = router;