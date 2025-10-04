import { useState } from "react";
import CropSelect from "./CropSelect";
import PriceChart from "./PriceChart";
import MarketStats from "./MarketStats";
import MarketInsights from "./MarketInsights";
import ContextCard from "./ContextCard";
import AIAnalysis from "./AIAnalysis";  // New AI Component

export default function AgriDashboard() {
  const [userType, setUserType] = useState("farmer");
  const [crop, setCrop] = useState("rice");
  const [timeRange, setTimeRange] = useState("week");

  const handleUserTypeChange = (e) => {
    console.log('Changing user type to:', e.target.value);
    setUserType(e.target.value);
  };

  const handleCropChange = (newCrop) => {
    console.log('Changing crop to:', newCrop);
    setCrop(newCrop);
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h1>AgriMarket Intelligence</h1>
        <select 
          className="dropdown" 
          value={userType} 
          onChange={handleUserTypeChange}
        >
          <option value="farmer">Farmer View</option>
          <option value="merchant">Merchant View</option>
          <option value="consumer">Consumer View</option>
        </select>
      </nav>

      <main className="main-content">
        <h2>{userType.charAt(0).toUpperCase() + userType.slice(1)} Dashboard</h2>
        <p>Track crop health, prices, and market conditions</p>

        <div className="dashboard-layout">
          {/* Main Panel - Left Side */}
          <div className="main-panel">
            <div className="card">
              <div className="select-container">
                <CropSelect selectedCrop={crop} setSelectedCrop={handleCropChange} />
                <select 
                  className="dropdown" 
                  value={timeRange} 
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <option value="week">Weekly</option>
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </div>

              <PriceChart crop={crop} timeRange={timeRange} />
              <MarketStats />
            </div>
          </div>

          {/* Side Panel - Right Side */}
          <div className="side-panel">
            <ContextCard userType={userType} />
            <MarketInsights />
            <AIAnalysis crop={crop} timeRange={timeRange} />
          </div>
        </div>
      </main>
    </div>
  );
}
