// routes/currencyRoutes.js
import express from "express";
import {
  getCurrencies,
  getRate,
  convertCurrency,
  getAllRates,
  getHistoricalRate,
} from "../services/currencyService.js";

const router = express.Router();

// API endpoints
router.get("/currencies", getCurrencies);
router.get("/rate", getRate);
router.get("/convert", convertCurrency);
router.get("/rates", getAllRates);
router.get("/historical", getHistoricalRate);

export default router;