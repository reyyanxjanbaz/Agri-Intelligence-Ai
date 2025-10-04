import { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";

export default function AIAnalysis({ crop, timeRange }) {
  const [aiRecommendation, setAiRecommendation] = useState("Loading AI insights...");

  useEffect(() => {
    async function fetchAIAnalysis() {
      try {
        // Simulating AI analysis with a delay
        setTimeout(() => {
          const insights = {
            wheat: "Wheat prices are expected to rise due to increased demand in export markets. Consider storing stocks for better profits.",
            rice: "Rice prices are stable but may drop due to increased supply. Selling now could be a good option.",
            corn: "Corn market is volatile. AI suggests monitoring weather conditions closely before making trade decisions.",
            sugarcane: "Sugarcane prices are expected to increase due to government subsidies. AI suggests expanding cultivation."
          };

          setAiRecommendation(insights[crop] || "AI analysis not available for this crop.");
        }, 2000);
      } catch (error) {
        setAiRecommendation("AI analysis could not be loaded. Try again later.");
      }
    }

    fetchAIAnalysis();
  }, [crop, timeRange]);

  return (
    <div className="ai-analysis">
      <h2 className="ai-title">
        <span>AI Market Analysis</span>
        <MessageCircle size={20} style={{ opacity: 0.7 }} />
      </h2>
      <p className="ai-text">{aiRecommendation}</p>
      <div className="ai-footer">
        <small>💡 Want personalized advice? Ask AgriBot for detailed insights!</small>
      </div>
    </div>
  );
}