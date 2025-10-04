const express = require("express");
const cors = require("cors");
const priceRoutes = require("./routes/prices");
const aiRoutes = require("./routes/aiAnalysis");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/prices", priceRoutes);
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));