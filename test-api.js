#!/usr/bin/env node

const axios = require('axios');

// Demo script to test AgriBot functionality
const BASE_URL = 'http://localhost:5001/api';

const colors = {
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

const log = (color, message) => console.log(`${colors[color]}${message}${colors.reset}`);

async function testAPI() {
  log('blue', '🧪 Testing AgriMarket Intelligence API...\n');

  try {
    // Test 1: Health Check
    log('yellow', '1. Testing API Health...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    log('green', `✅ Health Check: ${healthResponse.data.status}`);
    console.log('   Services:', healthResponse.data.services);

    // Test 2: Price API
    log('yellow', '\n2. Testing Price API...');
    const priceResponse = await axios.get(`${BASE_URL}/prices/rice`);
    log('green', `✅ Price Data: Current rice price ₹${priceResponse.data.current}`);
    console.log('   Historical:', priceResponse.data.historical);

    // Test 3: AI Prediction
    log('yellow', '\n3. Testing AI Prediction...');
    const aiResponse = await axios.post(`${BASE_URL}/ai`, {
      historicalPrices: [2400, 2450, 2500]
    });
    log('green', `✅ AI Prediction: ₹${aiResponse.data.predictedPrice}`);

    // Test 4: Chat API
    log('yellow', '\n4. Testing AgriBot Chat...');
    const sessionId = `demo_session_${Date.now()}`;
    
    const chatResponse = await axios.post(`${BASE_URL}/chat/message`, {
      message: "What is the best time to sell rice?",
      userType: "farmer",
      sessionId: sessionId,
      context: {
        currentCrop: "rice",
        currentTimeRange: "week"
      }
    });

    log('green', '✅ AgriBot Response:');
    console.log(`   "${chatResponse.data.message.substring(0, 100)}..."`);

    // Test 5: Conversation History
    log('yellow', '\n5. Testing Conversation History...');
    const historyResponse = await axios.get(`${BASE_URL}/chat/conversation/${sessionId}`);
    log('green', `✅ Conversation History: ${historyResponse.data.messages.length} messages`);

    log('green', '\n🎉 All tests passed! AgriMarket Intelligence API is working correctly.');

  } catch (error) {
    log('red', '\n❌ Test failed:');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Data:', error.response.data);
    } else if (error.request) {
      console.log('   No response received. Is the server running?');
    } else {
      console.log('   Error:', error.message);
    }
    
    log('yellow', '\n💡 Make sure to:');
    console.log('   - Start the backend server: npm start');
    console.log('   - Configure OpenAI API key in .env');
    console.log('   - Check if ports 5001 is available');
  }
}

// Run tests
testAPI();