const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");

dotenv.config();

const authRoutes = require("./routes/auth");
const purchaseRoutes = require("./routes/purchase");
const transferRoutes = require("./routes/transfer");
const assignmentRoutes = require("./routes/assigments");
const dashboardRoutes = require("./routes/dashboard");
const logsRoutes = require("./routes/logs");

const app = express();

// ✅ CORS setup
const allowedOrigins = [
  "http://localhost:5173",
  "https://military-asset-management-system-delta.vercel.app"
];
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (!allowedOrigins.includes(origin)) {
        return cb(new Error("CORS: Origin not allowed -> " + origin), false);
      }
      return cb(null, true);
    },
    credentials: true,
  })
);

// ✅ Middlewares
app.use(express.json());
app.use(morgan("dev"));

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/logs", logsRoutes);

// ✅ Demo dashboard endpoint (optional for frontend testing)
app.get("/api/dashboard-data", (req, res) => {
  res.json({
    purchases: 120,
    assigned: 80,
    expended: 40,
    closing: 60,
    assets: [
      { name: "Rifles", purchased: 100, assigned: 80, expended: 10, closing: 10 },
      { name: "Helmets", purchased: 200, assigned: 150, expended: 20, closing: 30 },
      { name: "Ammunition", purchased: 500, assigned: 300, expended: 100, closing: 100 },
    ],
  });
});

// ✅ Health check
app.get("/", (_req, res) => res.send("Server is running"));

// ✅ Connect DB & start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`🚀 Server running on port ${port}`));
  })
  .catch((err) => console.error("❌ DB connection error:", err));
