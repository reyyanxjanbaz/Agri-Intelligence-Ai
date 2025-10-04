// Configuration for the application
export const config = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001',
  WS_URL: import.meta.env.VITE_WS_URL || 'http://localhost:5001',
  APP_NAME: import.meta.env.VITE_APP_NAME || 'AgriMarket Intelligence'
};

// API endpoints
export const endpoints = {
  health: '/api/health',
  prices: '/api/prices',
  ai: '/api/ai',
  chat: {
    message: '/api/chat/message',
    conversation: '/api/chat/conversation',
    quickTest: '/api/chat/quick-test'
  }
};

// UI constants
export const crops = [
  { value: 'rice', label: 'Rice' },
  { value: 'wheat', label: 'Wheat' },
  { value: 'corn', label: 'Corn' },
  { value: 'sugarcane', label: 'Sugarcane' },
  { value: 'cotton', label: 'Cotton' },
  { value: 'soybean', label: 'Soybean' }
];

export const timeRanges = [
  { value: 'week', label: 'Weekly' },
  { value: 'month', label: 'Monthly' },
  { value: 'quarter', label: 'Quarterly' },
  { value: 'year', label: 'Yearly' }
];

export const userTypes = [
  { value: 'farmer', label: 'Farmer View' },
  { value: 'merchant', label: 'Merchant View' },
  { value: 'consumer', label: 'Consumer View' },
  { value: 'analyst', label: 'Market Analyst' }
];