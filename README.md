# AgriMarket Intelligence Platform

A comprehensive agricultural market intelligence platform powered by AI, providing real-time price predictions, market insights, and personalized advisory through an intelligent chatbot.

## 🌾 Features

### Core Platform

- **Multi-User Dashboard**: Tailored views for farmers, merchants, and consumers
- **Real-time Price Tracking**: Live crop price monitoring with historical trends
- **AI Price Predictions**: Machine learning-powered price forecasting
- **Market Analytics**: Comprehensive market statistics and insights
- **Responsive Design**: Optimized for desktop and mobile devices

### AgriBot - AI Assistant

- **Conversational AI**: OpenAI GPT-4 powered agricultural intelligence assistant
- **Context-Aware Responses**: Personalized advice based on user type and selected crops
- **Agricultural Knowledge Base**: Comprehensive database of farming practices and market intelligence
- **Real-time Chat**: Instant responses with conversation persistence
- **Multi-Stakeholder Support**: Specialized guidance for farmers, merchants, and consumers

## 🛠️ Technology Stack

### Frontend

- **React 19** - Modern UI framework
- **Vite** - Fast build tool and development server
- **Chart.js** - Interactive data visualization
- **Lucide React** - Beautiful icon library
- **Axios** - HTTP client for API communication
- **Socket.io Client** - Real-time communication

### Backend

- **Node.js & Express** - Server runtime and web framework
- **OpenAI API** - GPT-4 for natural language processing
- **MongoDB** - Document database for conversation persistence
- **Socket.io** - Real-time bidirectional communication
- **Express Rate Limit** - API protection and rate limiting
- **CORS** - Cross-origin resource sharing

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (optional - for conversation persistence)
- OpenAI API key

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/agri-market-intelligence.git
cd agri-market-intelligence
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure your environment variables in .env:
# OPENAI_API_KEY=your_openai_api_key_here
# MONGODB_URI=mongodb://localhost:27017/agri-intelligence (optional)
# PORT=5001

# Start the backend server
npm start
```

### 3. Frontend Setup

```bash
cd agri-dashboard

# Install dependencies
npm install

# Start the development server
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5001
- API Health Check: http://localhost:5001/api/health

## 🤖 AgriBot Configuration

### OpenAI Setup

1. Get your API key from [OpenAI Platform](https://platform.openai.com/)
2. Add it to your `.env` file:
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```

### MongoDB Setup (Optional)

For conversation persistence:

```bash
# Install MongoDB locally or use MongoDB Atlas
# Add to .env:
MONGODB_URI=mongodb://localhost:27017/agri-intelligence
```

Without MongoDB, the chatbot runs in memory-only mode.

## 📊 API Endpoints

### Price Data

- `GET /api/prices/:crop` - Get current and historical prices
- `POST /api/ai` - Generate price predictions

### AgriBot Chat

- `POST /api/chat/message` - Send message to chatbot
- `GET /api/chat/conversation/:sessionId` - Retrieve conversation history
- `PUT /api/chat/conversation/:sessionId/context` - Update conversation context
- `DELETE /api/chat/conversation/:sessionId` - Clear conversation

### System

- `GET /api/health` - API health check

## 💬 Using AgriBot

### Starting a Conversation

1. Click "Ask AgriBot" button in the bottom-right corner
2. Select your user type (Farmer/Merchant/Consumer)
3. Choose your crop of interest
4. Start asking questions!

### Example Queries

**For Farmers:**

- "When is the best time to sell wheat?"
- "What are the optimal growing conditions for rice?"
- "How can I improve my crop yield?"

**For Merchants:**

- "What are the price trends for corn this month?"
- "Should I buy sugarcane stocks now?"
- "What factors affect wheat prices?"

**For Consumers:**

- "When are rice prices lowest?"
- "How do I identify good quality wheat?"
- "What's the best time to buy vegetables?"

## 🔧 Development

### Project Structure

```
agri-market-intelligence/
├── agri-dashboard/          # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ChatBot.jsx  # AI chatbot component
│   │   │   └── ...
│   │   └── styles.css       # Global styles
│   └── package.json
├── backend/                 # Node.js backend
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   │   └── agriChatService.js  # AI chat service
│   └── server.js           # Main server file
└── README.md
```

### Adding New Features

1. **Backend**: Add routes in `/routes`, services in `/services`, models in `/models`
2. **Frontend**: Add components in `/components`, update styles in CSS files
3. **AgriBot**: Extend knowledge base in `agriChatService.js`

### Environment Variables

```bash
# Backend (.env)
OPENAI_API_KEY=your_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017/agri-intelligence
PORT=5001
NODE_ENV=development
JWT_SECRET=your_jwt_secret_here
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
FRONTEND_URL=http://localhost:5173
```

## 🚀 Deployment

### Production Build

```bash
# Frontend
cd agri-dashboard
npm run build

# Backend
cd backend
npm start
```

### Environment Setup

- Set `NODE_ENV=production`
- Configure production MongoDB URI
- Set up proper CORS origins
- Configure rate limiting for production load

## 🛡️ Security Features

- **Rate Limiting**: API protection against abuse
- **Input Validation**: Sanitization of user inputs
- **CORS Configuration**: Controlled cross-origin requests
- **Error Handling**: Graceful degradation and error responses
- **Session Management**: Secure conversation tracking

## 🧪 Testing

### Manual Testing

1. Test price prediction APIs
2. Verify chatbot responses
3. Check conversation persistence
4. Test error handling scenarios

### API Testing

Use tools like Postman or curl:

```bash
# Test chat endpoint
curl -X POST http://localhost:5001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is the best time to sell rice?",
    "userType": "farmer",
    "sessionId": "test_session_123",
    "context": {"currentCrop": "rice"}
  }'
```

## 📈 Future Enhancements

### Phase 1 (Next 3 months)

- **Weather Integration**: Real-time weather data and alerts
- **Market News Feed**: Curated agricultural news and updates
- **Price Alerts**: Automated notifications for price thresholds

### Phase 2 (3-6 months)

- **Voice Assistant**: Voice-to-text and text-to-voice capabilities
- **Advanced Analytics**: Predictive modeling with historical data
- **Mobile App**: React Native mobile application

### Phase 3 (6-12 months)

- **IoT Integration**: Sensor data from farms and storage facilities
- **Blockchain**: Supply chain transparency and traceability
- **Multi-language Support**: Regional language support for broader accessibility

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Common Issues

**AgriBot not responding:**

- Check OpenAI API key configuration
- Verify backend server is running
- Check network connectivity

**Price data not loading:**

- Ensure backend server is accessible
- Check CORS configuration
- Verify API endpoints

**Conversation not persisting:**

- Confirm MongoDB connection
- Check database permissions
- Verify conversation model schema

### Getting Help

- Create an issue on GitHub
- Check the API health endpoint: `/api/health`
- Review server logs for error messages

## 🏆 Acknowledgments

- OpenAI for providing powerful language models
- Chart.js for excellent data visualization
- MongoDB for reliable data persistence
- The open-source community for amazing tools and libraries

---

**Built with ❤️ for the agricultural community**
