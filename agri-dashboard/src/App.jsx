import AgriDashboard from "./components/AgriDashboard";
import ErrorBoundary from "./components/ErrorBoundary";
import Squares from "./components/Squares";
import "./styles.css";  

export default function App() {
  return (
    <ErrorBoundary>
      <div className="app-container">
        {/* Animated Background */}
        <div className="background-container">
          <Squares 
            direction="diagonal"
            speed={1}
            borderColor="rgba(32, 197, 68, 1)"
            squareSize={50}
            hoverFillColor="rgba(0, 68, 163, 1)"
          />
        </div>
        
        {/* Main Content */}
        <div className="content-overlay">
          <a href="#main-content" className="skip-link">Skip to main content</a>
          <AgriDashboard />
        </div>
      </div>
    </ErrorBoundary>
  );
}