import { useState } from "react";
import { timeRanges, userTypes } from "../config/constants";
import CropSelect from "./CropSelect";
import PriceChart from "./PriceChart";
import MarketStats from "./MarketStats";
import MarketInsights from "./MarketInsights";
import ContextCard from "./ContextCard";
import AIAnalysis from "./AIAnalysis";
import ChatBot from "./ChatBot";
import ErrorBoundary from "./ErrorBoundary";
import "./ChatBot.css";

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
      <nav className="navbar" role="banner">
        <h1>AgriMarket Intelligence</h1>
        <div className="select-wrapper">
          <label htmlFor="user-type-select" className="visually-hidden">
            Select user type
          </label>
          <select 
            id="user-type-select"
            className="dropdown enhanced-select" 
            value={userType} 
            onChange={handleUserTypeChange}
            aria-label="Select user type for personalized view"
          >
            {userTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
      </nav>

      <main className="main-content" id="main-content" role="main">
        <h2>{userType.charAt(0).toUpperCase() + userType.slice(1)} Dashboard</h2>
        <p>Track crop health, prices, and market conditions</p>

        <div className="dashboard-layout">
          {/* Main Panel - Left Side */}
          <div className="main-panel">
            <ErrorBoundary>
              <div className="card">
                <div className="select-container">
                  <CropSelect selectedCrop={crop} setSelectedCrop={handleCropChange} />
                  <div className="select-wrapper">
                    <label htmlFor="time-range-select" className="visually-hidden">
                      Select time range
                    </label>
                    <select 
                      id="time-range-select"
                      className="dropdown enhanced-select" 
                      value={timeRange} 
                      onChange={(e) => setTimeRange(e.target.value)}
                      aria-label="Select time range for analysis"
                    >
                      {timeRanges.map(range => (
                        <option key={range.value} value={range.value}>
                          {range.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <PriceChart crop={crop} timeRange={timeRange} />
                <MarketStats crop={crop} />
              </div>
            </ErrorBoundary>
          </div>

          {/* Side Panel - Right Side */}
          <div className="side-panel">
            <ErrorBoundary>
              <ContextCard userType={userType} />
            </ErrorBoundary>
            <ErrorBoundary>
              <MarketInsights />
            </ErrorBoundary>
            <ErrorBoundary>
              <AIAnalysis crop={crop} timeRange={timeRange} />
            </ErrorBoundary>
          </div>
        </div>
      </main>

      {/* AI ChatBot - Always available */}
      <ErrorBoundary>
        <ChatBot 
          userType={userType} 
          crop={crop} 
          timeRange={timeRange} 
        />
      </ErrorBoundary>
    </div>
  );
}
