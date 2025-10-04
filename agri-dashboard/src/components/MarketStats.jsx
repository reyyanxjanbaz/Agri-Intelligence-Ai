import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, Package } from 'lucide-react';
import { LoadingCard } from './LoadingSpinner';

export default function MarketStats({ crop = 'rice' }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Generate realistic market stats based on crop
  const generateStats = (cropType) => {
    const baseStats = {
      rice: { volume: 2340, activity: 'High', trend: 'upward', change: 5.2 },
      wheat: { volume: 1890, activity: 'Moderate', trend: 'stable', change: 1.1 },
      corn: { volume: 3120, activity: 'High', trend: 'upward', change: 3.8 },
      sugarcane: { volume: 4567, activity: 'Moderate', trend: 'downward', change: -2.3 },
      cotton: { volume: 1234, activity: 'Low', trend: 'stable', change: 0.5 },
      soybean: { volume: 2890, activity: 'High', trend: 'upward', change: 4.1 }
    };

    const base = baseStats[cropType] || baseStats.rice;
    
    // Add some randomness for realism
    const randomFactor = 0.9 + Math.random() * 0.2; // ±10% variation
    
    return {
      volume: Math.round(base.volume * randomFactor),
      activity: base.activity,
      trend: base.trend,
      change: Number((base.change * randomFactor).toFixed(1)),
      lastUpdated: new Date().toLocaleTimeString()
    };
  };

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const newStats = generateStats(crop);
        setStats(newStats);
      } catch (err) {
        setError('Failed to load market statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [crop]);

  if (loading) return <LoadingCard height="200px" message="Loading market stats..." />;
  if (error) return <div className="error">Error: {error}</div>;
  if (!stats) return <div>No market data available</div>;

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'upward':
        return <TrendingUp size={16} className="trend-up" />;
      case 'downward':
        return <TrendingDown size={16} className="trend-down" />;
      default:
        return <Activity size={16} className="trend-stable" />;
    }
  };

  const getActivityColor = (activity) => {
    switch (activity.toLowerCase()) {
      case 'high':
        return 'activity-high';
      case 'moderate':
        return 'activity-moderate';
      default:
        return 'activity-low';
    }
  };

  return (
    <div className="stats-grid">
      <div className="stat-card" role="region" aria-labelledby="volume-title">
        <div className="stat-header">
          <Package size={20} className="stat-icon" aria-hidden="true" />
          <h3 id="volume-title">Market Volume</h3>
        </div>
        <p className="stat-value">{stats.volume.toLocaleString()} tons</p>
        <small className="stat-subtitle">Daily traded volume</small>
      </div>
      
      <div className="stat-card" role="region" aria-labelledby="activity-title">
        <div className="stat-header">
          <Activity size={20} className="stat-icon" aria-hidden="true" />
          <h3 id="activity-title">Trade Activity</h3>
        </div>
        <p className={`stat-value ${getActivityColor(stats.activity)}`}>
          {stats.activity}
        </p>
        <small className="stat-subtitle">Current market activity</small>
      </div>
      
      <div className="stat-card" role="region" aria-labelledby="trend-title">
        <div className="stat-header">
          {getTrendIcon(stats.trend)}
          <h3 id="trend-title">Price Trend</h3>
        </div>
        <p className={`stat-value ${stats.change >= 0 ? 'positive' : 'negative'}`}>
          {stats.change >= 0 ? '+' : ''}{stats.change}%
        </p>
        <small className="stat-subtitle">24h change</small>
      </div>
      
      <div className="update-info">
        <small>Last updated: {stats.lastUpdated}</small>
      </div>
    </div>
  );
}