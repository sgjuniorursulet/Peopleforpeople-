const express = require("express");
const router = express.Router();
const User = require("../model/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

// Initialize Google Client
// Make sure to add GOOGLE_CLIENT_ID in your .env file
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// 1. Sign Up (Email/Password)
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email already registered" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword, role });
        await newUser.save();

        const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
        res.status(201).json({ token, user: { id: newUser._id, name, email, role } });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// 2. Sign In (Email/Password)
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// 3. Google Login (NEW)
router.post("/google", async (req, res) => {
    try {
        const { token } = req.body;

        // Verify the token sent from Frontend
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const { name, email, picture } = ticket.getPayload();

        let user = await User.findOne({ email });

        if (!user) {
            // Create user if they don't exist
            // Generate a random password since they use Google to login
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);

            user = new User({
                name,
                email,
                password: hashedPassword,
                role: "person", // Default role for Google users
            });
            await user.save();
        }

        // Generate JWT
        const appToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
        res.json({ token: appToken, user: { id: user._id, name: user.name, email: user.email, role: user.role } });

    } catch (err) {
        console.error("Google Auth Error:", err);
        res.status(400).json({ message: "Google Authentication failed" });
    }
});

module.exports = router;