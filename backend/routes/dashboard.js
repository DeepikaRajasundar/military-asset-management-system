const express = require("express");
const router = express.Router();

// Mock Dashboard Data API (You can replace with DB logic later)
router.get("/", (req, res) => {
    res.json({
        purchases: 120,
        assigned: 80,
        expended: 40,
        closing: 60,
        assets: [
            { name: "Rifles", purchased: 100, assigned: 80, expended: 10, closing: 10 },
            { name: "Helmets", purchased: 200, assigned: 150, expended: 20, closing: 30 },
            { name: "Ammunition", purchased: 500, assigned: 300, expended: 100, closing: 100 }
        ]
    });
});

module.exports = router;
