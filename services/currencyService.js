// services/currencyService.js
import axios from "axios";

// Basic in-memory cache (no database)
const cache = new Map();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

// Fetch exchange rates from live API or fallback to offline data
async function fetchRates(base = "USD") {
  const cacheKey = `rates_${base}`;
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.time < CACHE_TTL) {
    return cached.data;
  }

  try {
    const response = await axios.get(`https://open.er-api.com/v6/latest/${base}`);
    const data = response.data;

    if (!data?.rates) throw new Error("Invalid data from API");
    cache.set(cacheKey, { data, time: Date.now() });
    return data;
  } catch (error) {
    console.log("⚠️ Live API failed. Using fallback rates...");
    return {
      base_code: base,
      rates: {
        USD: 1,
        EUR: 0.94,
        GBP: 0.82,
        NGN: 1600,
        JPY: 150,
        CAD: 1.36,
        AUD: 1.5,
        INR: 83.2,
        CNY: 7.12,
      },
    };
  }
}

// --------------------
// Controller Functions
// --------------------

// 1️⃣ Get all supported currencies
export async function getCurrencies(req, res) {
  try {
    const data = await fetchRates("USD");
    res.json({ success: true, currencies: Object.keys(data.rates) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// 2️⃣ Get rate between two currencies
export async function getRate(req, res) {
  const { from, to } = req.query;
  if (!from || !to) {
    return res.status(400).json({ success: false, error: "'from' and 'to' are required" });
  }

  try {
    const data = await fetchRates(from.toUpperCase());
    const rate = data.rates[to.toUpperCase()];
    if (!rate) throw new Error("Invalid currency code");

    res.json({ success: true, from, to, rate });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// 3️⃣ Convert currency
export async function convertCurrency(req, res) {
  const { from, to, amount } = req.query;
  if (!from || !to || !amount) {
    return res
      .status(400)
      .json({ success: false, error: "'from', 'to', and 'amount' are required" });
  }

  try {
    const data = await fetchRates(from.toUpperCase());
    const rate = data.rates[to.toUpperCase()];
    if (!rate) throw new Error("Invalid currency code");

    const converted = Number(amount) * rate;
    res.json({
      success: true,
      from,
      to,
      amount: Number(amount),
      rate,
      converted,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// 4️⃣ Get all rates for a base currency
export async function getAllRates(req, res) {
  const base = (req.query.base || "USD").toUpperCase();
  try {
    const data = await fetchRates(base);
    res.json({ success: true, base, rates: data.rates });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// 5️⃣ Get historical exchange rate by date
export async function getHistoricalRate(req, res) {
  const { from, to, date } = req.query;
  if (!from || !to || !date) {
    return res
      .status(400)
      .json({ success: false, error: "'from', 'to', and 'date' are required" });
  }

  try {
    const response = await axios.get(
      `https://api.exchangerate.host/${date}?base=${from}&symbols=${to}`
    );
    const rate = response.data?.rates?.[to.toUpperCase()];
    if (!rate) throw new Error("Could not fetch rate for given date");
    res.json({ success: true, from, to, date, rate });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}