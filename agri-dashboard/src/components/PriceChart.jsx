import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import axios from "axios";

export default function PriceChart({ crop, timeRange }) {
  const [historicalPrices, setHistoricalPrices] = useState([]);
  const [predictedPrice, setPredictedPrice] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Generate dates based on timeRange
  const generateLabels = (timeRange) => {
    const labels = [];
    const today = new Date();
    
    switch(timeRange) {
      case 'week':
        for(let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        }
        labels.push('Predicted');
        break;
      case 'month':
        for(let i = 29; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          labels.push(date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }));
        }
        labels.push('Predicted');
        break;
      case 'year':
        for(let i = 11; i >= 0; i--) {
          const date = new Date(today);
          date.setMonth(date.getMonth() - i);
          labels.push(date.toLocaleDateString('en-US', { month: 'short' }));
        }
        labels.push('Predicted');
        break;
      default:
        labels.push(...['2 Days Ago', 'Yesterday', 'Today', 'Predicted']);
    }
    return labels;
  };

  // Generate mock historical data based on timeRange
  const generateHistoricalData = (basePrice, timeRange) => {
    const volatility = 0.02; // 2% price volatility
    const trend = 0.001; // slight upward trend
    const dataPoints = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 12;
    
    return Array(dataPoints).fill(0).map((_, index) => {
      const trendFactor = 1 + (trend * index);
      const randomFactor = 1 + (Math.random() - 0.5) * volatility;
      return Math.round(basePrice * trendFactor * randomFactor);
    });
  };

  useEffect(() => {
    async function fetchPrices() {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`http://localhost:5001/api/prices/${crop}`);
        console.log('Price data received:', res.data);
        
        const basePrice = res.data.current;
        const historical = generateHistoricalData(basePrice, timeRange);
        setHistoricalPrices(historical);

        // Get last 3 prices for prediction
        const recentPrices = historical.slice(-3);
        console.log('Sending recent prices for prediction:', recentPrices);

        const aiRes = await axios.post("http://localhost:5001/api/ai", {
          historicalPrices: recentPrices
        });
        
        console.log('AI prediction received:', aiRes.data);
        if (aiRes.data.predictedPrice) {
          setPredictedPrice(aiRes.data.predictedPrice);
        } else {
          throw new Error('No prediction received');
        }
        
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load price data");
      } finally {
        setLoading(false);
      }
    }
    fetchPrices();
  }, [crop, timeRange]);

  if (loading) return <div className="loading">Loading price data...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!historicalPrices.length) return <div>No price data available</div>;

  const labels = generateLabels(timeRange);

  const data = {
    labels,
    datasets: [
      {
        label: "Historical Price",
        data: historicalPrices,
        borderColor: "#15803d", // primary green
        backgroundColor: "rgba(21, 128, 61, 0.1)",
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 8,
        pointBackgroundColor: "#15803d",
        pointHoverBackgroundColor: "#15803d",
        pointBorderColor: "#fff",
        pointHoverBorderColor: "#fff",
        pointBorderWidth: 2,
        pointHoverBorderWidth: 2,
      },
      {
        label: "Predicted Price",
        data: Array(historicalPrices.length - 1)
          .fill(null)
          .concat([historicalPrices[historicalPrices.length - 1], predictedPrice]),
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.1)",
        tension: 0.4,
        pointRadius: (ctx) => {
          const index = ctx.dataIndex;
          return index >= ctx.dataset.data.length - 2 ? 6 : 0;
        },
        pointHoverRadius: 8,
        pointBackgroundColor: "#2563eb",
        pointHoverBackgroundColor: "#2563eb",
        pointBorderColor: "#fff",
        pointHoverBorderColor: "#fff",
        pointBorderWidth: 2,
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
      axis: 'x'
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#14532d',
          usePointStyle: true,
          pointStyle: 'circle',
        }
      },
      title: {
        display: true,
        text: `${crop.charAt(0).toUpperCase() + crop.slice(1)} Price Trends (${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}ly)`,
        font: {
          size: 16,
          weight: 'bold'
        },
        color: '#14532d',
      },
      tooltip: {
        enabled: true,
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        titleColor: '#14532d',
        bodyColor: '#14532d',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        padding: 10,
        displayColors: true,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += '₹' + context.parsed.y;
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: 'Price (₹)',
          color: '#14532d',
        },
        ticks: {
          callback: (value) => `₹${value}`,
          color: '#14532d',
        },
        grid: {
          color: 'rgba(20, 83, 45, 0.1)',
        }
      },
      x: {
        ticks: {
          color: '#14532d',
        },
        grid: {
          color: 'rgba(20, 83, 45, 0.1)',
        }
      }
    },
    hover: {
      mode: 'index',
      intersect: false
    }
  };

  return (
    <div className="card">
      <div className="chart-container">
        <Line data={data} options={options} />
      </div>
      <div className="price-summary">
        <p>Current Price: ₹{historicalPrices[historicalPrices.length - 1]}</p>
        <p>Predicted Price: ₹{predictedPrice}</p>
      </div>
    </div>
  );
}