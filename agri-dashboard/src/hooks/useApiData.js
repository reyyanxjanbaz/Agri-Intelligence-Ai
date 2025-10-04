import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';

// Hook for managing price data and predictions
export const usePriceData = (crop, timeRange) => {
  const [data, setData] = useState({
    historicalPrices: [],
    predictedPrice: null,
    currentPrice: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Generate mock historical data based on timeRange
  const generateHistoricalData = (basePrice, timeRange) => {
    const volatility = 0.02; // 2% price volatility
    const trend = 0.001; // slight upward trend
    const dataPoints = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : timeRange === 'quarter' ? 90 : 12;
    
    return Array(dataPoints).fill(0).map((_, index) => {
      const trendFactor = 1 + (trend * index);
      const randomFactor = 1 + (Math.random() - 0.5) * volatility;
      return Math.round(basePrice * trendFactor * randomFactor);
    });
  };

  useEffect(() => {
    const fetchPriceData = async () => {
      if (!crop) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Get current price
        const priceData = await apiService.getPrice(crop);
        const basePrice = priceData.current;
        
        // Generate historical data
        const historical = generateHistoricalData(basePrice, timeRange);
        
        // Get prediction
        const recentPrices = historical.slice(-3);
        const predictionData = await apiService.getPrediction(recentPrices);
        
        setData({
          historicalPrices: historical,
          predictedPrice: predictionData.predictedPrice,
          currentPrice: basePrice
        });
      } catch (err) {
        setError(err.message || 'Failed to fetch price data');
      } finally {
        setLoading(false);
      }
    };

    fetchPriceData();
  }, [crop, timeRange]);

  return { data, loading, error, refetch: () => fetchPriceData() };
};

// Hook for managing chat functionality
export const useChat = (userType, sessionId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (message, context = {}) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.sendChatMessage(message, userType, sessionId, context);
      
      const assistantMessage = {
        id: response.messageId || Date.now() + 1,
        role: 'assistant',
        content: response.message,
        timestamp: response.timestamp
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError(err.message);
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: "I'm sorry, I'm having trouble responding right now. Please try again.",
        timestamp: new Date().toISOString(),
        isError: true
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearConversation = async () => {
    try {
      await apiService.clearChatConversation(sessionId);
      setMessages([]);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadConversation = async () => {
    try {
      const response = await apiService.getChatConversation(sessionId);
      if (response.messages && response.messages.length > 0) {
        setMessages(response.messages);
      }
    } catch (err) {
      // Ignore error for empty conversations
      console.log('No conversation history found');
    }
  };

  return {
    messages,
    loading,
    error,
    sendMessage,
    clearConversation,
    loadConversation,
    setError
  };
};

// Hook for application health monitoring
export const useHealthCheck = () => {
  const [health, setHealth] = useState({
    status: 'unknown',
    services: {}
  });
  const [lastCheck, setLastCheck] = useState(null);

  const checkHealth = async () => {
    try {
      const healthData = await apiService.healthCheck();
      setHealth(healthData);
      setLastCheck(new Date());
    } catch (err) {
      setHealth({
        status: 'error',
        services: { api: false },
        error: err.message
      });
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    checkHealth();
    
    // Check health every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return { health, lastCheck, checkHealth };
};