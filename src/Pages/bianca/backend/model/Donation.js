const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
    {
        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        cause: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cause",
            required: true,
        },
        type: {
            type: String,
            enum: ["money", "item"],
            required: true,
        },
        amount: { type: Number },        // Used if type is 'money'
        itemDescription: { type: String }, // Used if type is 'item'
        status: {
            type: String,
            enum: ["pending", "completed"],
            default: "completed", // Simplify to completed for now
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);