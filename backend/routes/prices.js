const express = require("express");
const router = express.Router();

// More realistic mock data with historical prices
const cropPrices = {
  rice: {
    current: 2500,
    historical: [2400, 2450, 2500],  // Last 3 days
    predictedHigh: 2600
  },
  wheat: {
    current: 2200,
    historical: [2100, 2150, 2200],
    predictedHigh: 2300
  },
  corn: {
    current: 1800,
    historical: [1750, 1780, 1800],
    predictedHigh: 1900
  },
  sugarcane: {
    current: 3000,
    historical: [2900, 2950, 3000],
    predictedHigh: 3100
  }
};

// GET: Fetch price data
router.get("/:crop", (req, res) => {
  const crop = req.params.crop.toLowerCase();
  if (cropPrices[crop]) {
    res.json(cropPrices[crop]);
  } else {
    res.status(404).json({ message: "Crop not found" });
  }
});

module.exports = router;