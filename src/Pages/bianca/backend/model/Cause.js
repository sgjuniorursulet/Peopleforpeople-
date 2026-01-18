const mongoose = require("mongoose");

const causeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            enum: ["clothes", "food", "toys", "medical", "money"],
            required: true,
        },
        goalAmount: {
            type: Number, // optional (for money donations)
        },
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Cause", causeSchema);
