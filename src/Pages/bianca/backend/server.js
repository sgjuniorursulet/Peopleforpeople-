const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "mondo.env") });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Database
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/p4p")
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error(err));

// --- ROUTES ---
app.use("/api/auth", require("./routes/auth"));
app.use("/api/causes", require("./routes/causeRoutes"));
app.use("/api/donations", require("./routes/donationRoutes")); // <--- NEW LINE
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/org-causes", require("./routes/orgCauseRoutes"));
app.use("/api/rewards", require("./routes/rewardRoutes"));

app.get("/api/health", (req, res) => {
    res.json({
        ok: true,
        routes: [
            "/api/auth",
            "/api/causes",
            "/api/donations",
            "/api/appointments",
            "/api/events",
            "/api/org-causes",
            "/api/rewards",
        ],
        baseDir: __dirname,
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Backend base dir: ${__dirname}`);
});
