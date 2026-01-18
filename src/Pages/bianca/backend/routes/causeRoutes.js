const express = require("express");
const router = express.Router();
const Cause = require("../model/Cause");
const { protect, onlyOrganization } = require("../middleware/authMiddleware");



router.post("/", protect, onlyOrganization, async (req, res) => {
    try {
        const newCause = await Cause.create({
            ...req.body,
            organization: req.user._id
        });
        res.status(201).json(newCause);
    } catch (error) {
        console.error("Eroare la salvare:", error);
        res.status(400).json({ message: "Nu s-a putut crea cauza", error: error.message });
    }
});

// Ruta GET pentru a vedea cauzele (folosită în pagina Events)
router.get("/", async (req, res) => {
    try {
        const causes = await Cause.find().populate("organization", "name");
        res.json(causes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;