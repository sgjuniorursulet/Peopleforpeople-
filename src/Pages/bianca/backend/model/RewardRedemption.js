const mongoose = require("mongoose");

const rewardRedemptionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        rewardId: { type: String, required: true },
        title: { type: String, required: true },
        cost: { type: Number, required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("RewardRedemption", rewardRedemptionSchema);
