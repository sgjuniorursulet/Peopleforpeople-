const express = require("express");
const router = express.Router();
const OrgCause = require("../model/OrgCause");
const { protect, onlyOrganization } = require("../middleware/authMiddleware");

router.get("/my", protect, onlyOrganization, async (req, res) => {
    try {
        const causes = await OrgCause.find({ organization: req.user._id })
            .sort({ createdAt: -1 });
        res.json(causes);
    } catch (error) {
        res.status(500).json({ message: "Error fetching causes" });
    }
});

router.post("/", protect, onlyOrganization, async (req, res) => {
    try {
        const {
            title,
            category,
            description,
            goalType,
            target,
            collected,
            status,
            urgency,
            startDate,
            endDate,
        } = req.body;

        if (!title || !category || !description || !goalType || !target || !startDate) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const cause = await OrgCause.create({
            organization: req.user._id,
            title,
            category,
            description,
            goalType,
            target,
            collected: collected || 0,
            status: status || "Active",
            urgency: urgency || "Normal",
            startDate,
            endDate: endDate || "",
        });

        res.status(201).json(cause);
    } catch (error) {
        res.status(400).json({ message: "Could not create cause" });
    }
});

router.patch("/:id", protect, onlyOrganization, async (req, res) => {
    try {
        const allowed = [
            "title",
            "category",
            "description",
            "goalType",
            "target",
            "collected",
            "status",
            "urgency",
            "startDate",
            "endDate",
        ];
        const updates = {};
        allowed.forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        });

        const cause = await OrgCause.findOneAndUpdate(
            { _id: req.params.id, organization: req.user._id },
            updates,
            { new: true }
        );

        if (!cause) {
            return res.status(404).json({ message: "Cause not found" });
        }

        res.json(cause);
    } catch (error) {
        res.status(400).json({ message: "Could not update cause" });
    }
});

router.delete("/:id", protect, onlyOrganization, async (req, res) => {
    try {
        const cause = await OrgCause.findOneAndDelete({
            _id: req.params.id,
            organization: req.user._id,
        });

        if (!cause) {
            return res.status(404).json({ message: "Cause not found" });
        }

        res.json({ message: "Cause removed" });
    } catch (error) {
        res.status(400).json({ message: "Could not remove cause" });
    }
});

module.exports = router;
