import axios from 'axios';
import { config, endpoints } from '../config/constants';

// Create axios instance with default config
const api = axios.create({
  baseURL: config.API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`API Error: ${error.response?.status} ${error.config?.url}`, error.message);
    
    // Handle common errors
    if (error.response?.status === 429) {
      throw new Error('Too many requests. Please wait a moment and try again.');
    } else if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please check your connection.');
    } else if (!error.response) {
      throw new Error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // Health check
  healthCheck: async () => {
    const response = await api.get(endpoints.health);
    return response.data;
  },

  // Price services
  getPrice: async (crop) => {
    const response = await api.get(`${endpoints.prices}/${crop}`);
    return response.data;
  },

  getPrediction: async (historicalPrices) => {
    const response = await api.post(endpoints.ai, { historicalPrices });
    return response.data;
  },

  // Chat services
  sendChatMessage: async (message, userType, sessionId, context = {}) => {
    const response = await api.post(endpoints.chat.message, {
      message,
      userType,
      sessionId,
      context
    });
    return response.data;
  },

  getChatConversation: async (sessionId) => {
    const response = await api.get(`${endpoints.chat.conversation}/${sessionId}`);
    return response.data;
  },

  clearChatConversation: async (sessionId) => {
    const response = await api.delete(`${endpoints.chat.conversation}/${sessionId}`);
    return response.data;
  },

  quickChatTest: async (message) => {
    const response = await api.post(endpoints.chat.quickTest, { message });
    return response.data;
  }
};

export default api;