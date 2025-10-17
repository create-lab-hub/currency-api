// index.js
import express from "express";
import currencyRoutes from "./routes/currencyRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Register routes
app.use("/", currencyRoutes);

// Default route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🌍 Welcome to the Currency Exchange API",
    endpoints: {
      currencies: "/currencies",
      rate: "/rate?from=USD&to=NGN",
      convert: "/convert?from=USD&to=NGN&amount=100",
      rates: "/rates?base=USD",
      historical: "/historical?from=USD&to=NGN&date=2023-05-01"
    },
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Currency API running on http://localhost:${PORT}`);
});