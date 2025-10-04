# AgriMarket Intelligence - Testing Guide

## 🧪 Complete System Testing

### Prerequisites

- Backend server running on port 5001
- Frontend development server on port 5173
- OpenAI API key configured (optional for basic testing)

### Quick Start Testing

```bash
# 1. Start the platform
./start-dev.sh

# 2. Test API endpoints
node test-api.js

# 3. Open browser
open http://localhost:5173
```

## 🔬 Manual Testing Scenarios

### 1. Basic Dashboard Functionality

- [ ] Switch between user types (Farmer/Merchant/Consumer)
- [ ] Change crop selection (Rice/Wheat/Corn/Sugarcane)
- [ ] Toggle time ranges (Weekly/Monthly/Yearly)
- [ ] Verify price charts update correctly
- [ ] Check AI analysis panel updates

### 2. AgriBot Testing

#### 2.1 Chat Interface

- [ ] Click "Ask AgriBot" button
- [ ] Verify chat window opens with welcome message
- [ ] Test minimize/maximize functionality
- [ ] Test window close and reopen

#### 2.2 Basic Conversations

```
Test Message 1: "What is the best time to sell rice?"
Expected: Context-aware farming advice based on user type

Test Message 2: "How do weather conditions affect wheat prices?"
Expected: Weather impact analysis and recommendations

Test Message 3: "What are the optimal growing conditions for corn?"
Expected: Detailed agricultural guidance with specific parameters
```

#### 2.3 User-Type Specific Responses

**As Farmer:**

- Ask: "When should I harvest my wheat crop?"
- Expected: Farming-focused advice with harvest indicators

**As Merchant:**

- Ask: "Should I buy rice stocks now?"
- Expected: Trading-focused advice with market timing

**As Consumer:**

- Ask: "When are vegetable prices lowest?"
- Expected: Consumer-focused buying tips and timing

### 3. Error Handling

- [ ] Test with backend server stopped
- [ ] Test with invalid OpenAI API key
- [ ] Test rapid message sending (rate limiting)
- [ ] Test very long messages
- [ ] Test special characters and emojis

### 4. Conversation Persistence

- [ ] Send messages and refresh page
- [ ] Verify conversation history loads
- [ ] Test "Clear Chat" functionality
- [ ] Test multiple browser tabs/sessions

## 📊 API Testing

### Health Check

```bash
curl http://localhost:5001/api/health
```

Expected: Status "healthy" with service information

### Price Data

```bash
curl http://localhost:5001/api/prices/rice
```

Expected: Current price and historical data

### AI Prediction

```bash
curl -X POST http://localhost:5001/api/ai \
  -H "Content-Type: application/json" \
  -d '{"historicalPrices": [2400, 2450, 2500]}'
```

Expected: Predicted price value

### Chat API

```bash
curl -X POST http://localhost:5001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is the best time to sell rice?",
    "userType": "farmer",
    "sessionId": "test_session_123",
    "context": {"currentCrop": "rice"}
  }'
```

Expected: AI-generated response with agricultural advice

## 🎯 Performance Testing

### Response Times

- [ ] Chat responses < 3 seconds
- [ ] Price data loading < 1 second
- [ ] Chart rendering < 2 seconds
- [ ] Page load time < 3 seconds

### Load Testing

```bash
# Test multiple concurrent chat requests
for i in {1..10}; do
  curl -X POST http://localhost:5001/api/chat/message \
    -H "Content-Type: application/json" \
    -d "{\"message\": \"Test message $i\", \"userType\": \"farmer\", \"sessionId\": \"load_test_$i\"}" &
done
wait
```

## 🔧 Troubleshooting

### Common Issues

**AgriBot not responding:**

```bash
# Check if backend is running
curl http://localhost:5001/api/health

# Check OpenAI API key
grep OPENAI_API_KEY backend/.env

# Check logs
cd backend && npm start
```

**Price charts not loading:**

```bash
# Test price API
curl http://localhost:5001/api/prices/rice

# Check CORS settings in backend/server.js
# Verify frontend is connecting to correct backend URL
```

**Frontend build issues:**

```bash
cd agri-dashboard
npm install
npm run dev
```

**Database connection issues:**

```bash
# Check MongoDB connection (optional)
# If no MongoDB, app runs in memory-only mode
echo "MongoDB is optional for basic functionality"
```

## 📱 Mobile Testing

### Responsive Design

- [ ] Test on mobile browsers (iOS Safari, Android Chrome)
- [ ] Verify chat interface adapts to small screens
- [ ] Test touch interactions
- [ ] Check horizontal/vertical orientation

### Performance on Mobile

- [ ] Fast loading on 3G/4G networks
- [ ] Smooth scrolling and animations
- [ ] Battery usage optimization
- [ ] Offline capability (basic caching)

## 🔒 Security Testing

### Input Validation

- [ ] Test XSS attacks in chat messages
- [ ] Test SQL injection attempts
- [ ] Test extremely long inputs
- [ ] Test special characters and scripts

### Rate Limiting

- [ ] Send rapid requests to test rate limiting
- [ ] Verify proper error messages
- [ ] Test recovery after rate limit

### API Security

- [ ] Test unauthorized access attempts
- [ ] Verify CORS policy enforcement
- [ ] Test API endpoints without required parameters

## 📈 User Experience Testing

### Accessibility

- [ ] Test with screen readers
- [ ] Verify keyboard navigation
- [ ] Check color contrast ratios
- [ ] Test with accessibility tools

### Usability

- [ ] First-time user experience
- [ ] Learning curve for new features
- [ ] Error message clarity
- [ ] Help and guidance availability

## 🎉 Success Criteria

### Functional Requirements

- ✅ All user types can access appropriate features
- ✅ AgriBot provides relevant agricultural advice
- ✅ Price data displays accurately
- ✅ Chat conversations persist correctly
- ✅ Error handling works gracefully

### Performance Requirements

- ✅ Response times under target thresholds
- ✅ System handles concurrent users
- ✅ Mobile performance acceptable
- ✅ No memory leaks or crashes

### Quality Requirements

- ✅ Clean, professional user interface
- ✅ Accurate agricultural information
- ✅ Proper error messages and guidance
- ✅ Consistent behavior across browsers

---

## 📞 Reporting Issues

When reporting issues, please include:

1. Steps to reproduce
2. Expected vs actual behavior
3. Browser/device information
4. Console error messages
5. Screenshots if applicable

Submit issues to: [GitHub Issues](https://github.com/yourusername/agri-market-intelligence/issues)
