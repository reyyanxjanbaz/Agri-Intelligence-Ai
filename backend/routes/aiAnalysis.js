const express = require("express");
const router = express.Router();

// Improved prediction logic
const predictPrice = async (historicalPrices) => {
  // Get the last few prices
  const recentPrices = historicalPrices.slice(-3);
  
  // Calculate average price change
  let avgChange = 0;
  for (let i = 1; i < recentPrices.length; i++) {
    avgChange += recentPrices[i] - recentPrices[i - 1];
  }
  avgChange = avgChange / (recentPrices.length - 1);

  // Add some controlled randomness
  const volatility = recentPrices[recentPrices.length - 1] * 0.02; // 2% volatility
  const randomFactor = (Math.random() - 0.5) * volatility;

  // Calculate predicted price
  const lastPrice = recentPrices[recentPrices.length - 1];
  const predictedPrice = lastPrice + avgChange + randomFactor;

  // Ensure prediction stays within reasonable bounds
  return Math.round(Math.max(lastPrice * 0.95, Math.min(lastPrice * 1.05, predictedPrice)));
};

router.post("/", async (req, res) => {
  const { historicalPrices } = req.body;

  if (!historicalPrices || !Array.isArray(historicalPrices) || historicalPrices.length < 2) {
    return res.status(400).json({ 
      message: "Invalid data: Need at least 2 historical prices",
      predictedPrice: null 
    });
  }

  try {
    const predictedPrice = await predictPrice(historicalPrices);
    console.log('Prediction generated:', {
      historicalPrices,
      predictedPrice
    });
    res.json({ predictedPrice });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ 
      message: "Prediction failed", 
      error: error.message,
      predictedPrice: null 
    });
  }
});

module.exports = router;