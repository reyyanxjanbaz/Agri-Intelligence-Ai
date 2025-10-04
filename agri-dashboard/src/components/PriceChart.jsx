import { useState, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from "react-chartjs-2";
import { RefreshCw, Download, TrendingUp } from 'lucide-react';
import { usePriceData } from '../hooks/useApiData';
import { LoadingCard } from './LoadingSpinner';
import ErrorBoundary from './ErrorBoundary';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function PriceChart({ crop, timeRange }) {
  const { data, loading, error, refetch } = usePriceData(crop, timeRange);
  const chartRef = useRef(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const downloadChart = () => {
    if (chartRef.current) {
      const url = chartRef.current.toBase64Image();
      const link = document.createElement('a');
      link.download = `${crop}-price-chart-${timeRange}.png`;
      link.href = url;
      link.click();
    }
  };

  if (loading) return <LoadingCard height="400px" message="Loading price data..." />;
  if (error) {
    return (
      <div className="card">
        <div className="error-state">
          <p className="error-message">Error: {error}</p>
          <button onClick={handleRefresh} className="retry-button">
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }
  if (!data.historicalPrices.length) return <div className="card">No price data available</div>;

  const { historicalPrices, predictedPrice, currentPrice } = data;
  const priceChange = predictedPrice - currentPrice;
  const priceChangePercent = ((priceChange / currentPrice) * 100).toFixed(2);

  // Prepare chart data
  const labels = [];
  const historicalData = [];
  const predictedData = [];

  // Create historical data points
  for (let i = 0; i < historicalPrices.length; i++) {
    labels.push(`Day ${i + 1}`);
    historicalData.push(historicalPrices[i]);
    predictedData.push(null); // No prediction for historical days
  }

  // Add prediction point
  labels.push(`Day ${historicalPrices.length + 1} (Pred)`);
  historicalData.push(null); // No historical data for prediction day
  predictedData.push(predictedPrice);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Historical Prices',
        data: historicalData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
      },
      {
        label: 'Price Prediction',
        data: predictedData,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        borderWidth: 3,
        borderDash: [5, 5],
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 8,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#3b82f6',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ₹${context.parsed.y?.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(156, 163, 175, 0.2)',
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 11,
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(156, 163, 175, 0.2)',
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 11,
          },
          callback: function(value) {
            return '₹' + value.toLocaleString();
          }
        }
      }
    }
  };

  return (
    <ErrorBoundary>
      <div className="card">
        <div className="chart-header">
          <h3>Price Analysis - {crop.charAt(0).toUpperCase() + crop.slice(1)}</h3>
          <div className="chart-controls">
            <button onClick={handleRefresh} className="icon-button" disabled={isRefreshing}>
              <RefreshCw size={16} className={isRefreshing ? 'spinning' : ''} />
            </button>
            <button onClick={downloadChart} className="icon-button">
              <Download size={16} />
            </button>
          </div>
        </div>
        
        <div className="chart-container" style={{ height: '300px', position: 'relative' }}>
          <Line ref={chartRef} data={chartData} options={chartOptions} />
        </div>
        
        <div className="price-summary">
          <div className="price-item">
            <label>Current Price:</label>
            <span className="price-value">₹{currentPrice?.toLocaleString()}</span>
          </div>
          <div className="price-item">
            <label>Predicted Price:</label>
            <span className="price-value">₹{predictedPrice?.toLocaleString()}</span>
          </div>
          <div className="price-item">
            <label>Expected Change:</label>
            <span className={`price-change ${priceChange >= 0 ? 'positive' : 'negative'}`}>
              <TrendingUp size={14} className={priceChange >= 0 ? '' : 'flipped'} />
              {priceChange >= 0 ? '+' : ''}₹{Math.abs(priceChange).toLocaleString()} ({priceChangePercent}%)
            </span>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}