const mongoose = require("mongoose");

const orgCauseSchema = new mongoose.Schema(
    {
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: { type: String, required: true },
        category: { type: String, required: true },
        description: { type: String, required: true },
        goalType: {
            type: String,
            enum: ["Money", "Items", "Volunteers"],
            required: true,
        },
        target: { type: Number, required: true },
        collected: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ["Active", "Paused", "Completed"],
            default: "Active",
        },
        urgency: {
            type: String,
            enum: ["Normal", "Urgent"],
            default: "Normal",
        },
        startDate: { type: String, required: true },
        endDate: { type: String, default: "" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("OrgCause", orgCauseSchema);
