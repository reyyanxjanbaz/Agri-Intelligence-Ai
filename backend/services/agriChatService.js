const OpenAI = require('openai');

class AgriChatService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    // Agricultural knowledge base for RAG
    this.knowledgeBase = {
      crops: {
        rice: {
          optimal_ph: "5.5-7.0",
          growing_season: "Kharif (June-October)",
          water_needs: "High (1500-2000mm)",
          soil_type: "Clay loam, well-drained",
          harvest_indicators: "Golden yellow color, 80-85% maturity"
        },
        wheat: {
          optimal_ph: "6.0-7.5",
          growing_season: "Rabi (November-April)", 
          water_needs: "Medium (450-650mm)",
          soil_type: "Well-drained loamy soil",
          harvest_indicators: "Hard grains, moisture content 12-14%"
        },
        corn: {
          optimal_ph: "6.0-6.8",
          growing_season: "Kharif (June-September)",
          water_needs: "Medium-High (500-800mm)",
          soil_type: "Well-drained, fertile soil",
          harvest_indicators: "Kernels dented, 15-20% moisture"
        },
        sugarcane: {
          optimal_ph: "6.5-7.5",
          growing_season: "Year-round (18 months)",
          water_needs: "Very High (1800-2500mm)",
          soil_type: "Deep, well-drained fertile soil",
          harvest_indicators: "High sugar content, 10-15 months maturity"
        }
      },
      
      market_insights: {
        price_factors: [
          "Seasonal demand patterns",
          "Weather conditions and rainfall",
          "Government policies and subsidies",
          "Export-import regulations",
          "Storage and transportation costs",
          "Global commodity prices"
        ],
        timing_strategies: {
          farmer: "Sell during peak demand, store during harvest glut",
          merchant: "Buy during harvest season, sell during scarcity",
          consumer: "Buy during harvest season for lower prices"
        }
      },

      best_practices: {
        sustainable_farming: [
          "Crop rotation to maintain soil health",
          "Integrated pest management",
          "Efficient water management systems",
          "Organic fertilizer usage",
          "Precision agriculture techniques"
        ],
        market_strategies: [
          "Direct marketing to reduce intermediaries",
          "Value addition through processing",
          "Contract farming for assured returns",
          "Cooperative marketing for better prices"
        ]
      }
    };
  }

  // Generate system prompt based on user type and context
  generateSystemPrompt(userType, context = {}) {
    const basePrompt = `You are AgriBot, an expert agricultural intelligence assistant specialized in Indian agriculture and market intelligence. You provide accurate, practical, and actionable advice.

User Type: ${userType.toUpperCase()}
Current Context: ${JSON.stringify(context)}

CORE CAPABILITIES:
- Agricultural best practices and crop management
- Market price analysis and predictions
- Timing strategies for buying/selling
- Weather-based recommendations
- Sustainable farming practices
- Government schemes and subsidies

PERSONALITY & TONE:
- Professional yet approachable
- Use simple language, avoid excessive jargon
- Provide specific, actionable advice
- Include relevant data and numbers when available
- Be encouraging and supportive

USER-SPECIFIC GUIDANCE:
${this.getUserSpecificGuidance(userType)}

KNOWLEDGE BASE ACCESS:
You have access to comprehensive agricultural knowledge including:
- Crop-specific growing conditions and best practices
- Market dynamics and price factors
- Seasonal patterns and timing strategies
- Sustainable farming techniques

Always prioritize practical, implementable advice tailored to the user's specific needs and context.`;

    return basePrompt;
  }

  getUserSpecificGuidance(userType) {
    switch(userType) {
      case 'farmer':
        return `FARMER FOCUS:
- Crop selection and rotation advice
- Optimal planting and harvesting times
- Yield optimization techniques
- Cost-effective farming methods
- Market timing for selling crops
- Government schemes and subsidies
- Risk management strategies`;

      case 'merchant':
        return `MERCHANT FOCUS:
- Market demand predictions
- Price trend analysis
- Supply chain optimization
- Storage and transportation advice
- Quality assessment parameters
- Profit margin optimization
- Seasonal buying strategies`;

      case 'consumer':
        return `CONSUMER FOCUS:
- Seasonal price patterns
- Quality indicators for fresh produce
- Best times to buy specific crops
- Nutritional information
- Storage and preservation tips
- Local market insights
- Budget-friendly purchasing strategies`;

      default:
        return 'Provide general agricultural and market intelligence guidance.';
    }
  }

  // Get relevant knowledge from knowledge base
  getRelevantKnowledge(query, context = {}) {
    const { currentCrop } = context;
    let relevantInfo = [];

    // Add crop-specific information if available
    if (currentCrop && this.knowledgeBase.crops[currentCrop]) {
      relevantInfo.push(`Crop Information for ${currentCrop}:`, 
        JSON.stringify(this.knowledgeBase.crops[currentCrop], null, 2));
    }

    // Add market insights
    relevantInfo.push('Market Insights:', 
      JSON.stringify(this.knowledgeBase.market_insights, null, 2));

    // Add best practices
    relevantInfo.push('Best Practices:', 
      JSON.stringify(this.knowledgeBase.best_practices, null, 2));

    return relevantInfo.join('\n\n');
  }

  // Main chat completion method
  async generateResponse(messages, userType, context = {}) {
    try {
      const systemPrompt = this.generateSystemPrompt(userType, context);
      const relevantKnowledge = this.getRelevantKnowledge(messages[messages.length - 1]?.content, context);

      const messagesWithContext = [
        { role: 'system', content: systemPrompt },
        { role: 'system', content: `Relevant Knowledge:\n${relevantKnowledge}` },
        ...messages
      ];

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: messagesWithContext,
        max_tokens: 800,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      });

      return {
        success: true,
        message: response.choices[0].message.content,
        usage: response.usage
      };

    } catch (error) {
      console.error('OpenAI API Error:', error);
      
      // Fallback response for various error types
      if (error.code === 'insufficient_quota') {
        return {
          success: false,
          message: "I'm currently experiencing high demand. Please try again in a moment.",
          error: 'quota_exceeded'
        };
      }

      if (error.code === 'rate_limit_exceeded') {
        return {
          success: false,
          message: "Too many requests. Please wait a moment before asking again.",
          error: 'rate_limit'
        };
      }

      return {
        success: false,
        message: "I'm having trouble connecting to my knowledge base. Please try again.",
        error: 'general_error'
      };
    }
  }

  // Generate quick responses for common agricultural queries
  generateQuickResponse(query, userType, context = {}) {
    const lowerQuery = query.toLowerCase();
    
    // Price-related queries
    if (lowerQuery.includes('price') || lowerQuery.includes('cost')) {
      return this.generatePriceResponse(userType, context);
    }

    // Weather-related queries
    if (lowerQuery.includes('weather') || lowerQuery.includes('rain')) {
      return this.generateWeatherResponse(userType, context);
    }

    // Harvest-related queries
    if (lowerQuery.includes('harvest') || lowerQuery.includes('when to sell')) {
      return this.generateHarvestResponse(userType, context);
    }

    return null; // No quick response available
  }

  generatePriceResponse(userType, context) {
    const { currentCrop } = context;
    const cropName = currentCrop || 'your crop';
    
    switch(userType) {
      case 'farmer':
        return `Based on current market trends for ${cropName}, I recommend monitoring price patterns for the next 2-3 days. Generally, selling immediately after harvest leads to lower prices. Consider storage if you have facilities, as prices typically rise 2-3 months post-harvest.`;
      case 'merchant':
        return `For ${cropName} trading, current market indicators suggest moderate volatility. Consider bulk purchasing during harvest season (typically 15-20% below peak prices) and gradual selling during demand peaks.`;
      case 'consumer':
        return `${cropName} prices are typically lowest during harvest season. For better deals, consider buying in bulk during peak harvest months and proper storage. Wholesale markets offer 10-15% better prices than retail.`;
      default:
        return null;
    }
  }

  generateWeatherResponse(userType, context) {
    const { currentCrop } = context;
    
    if (currentCrop && this.knowledgeBase.crops[currentCrop]) {
      const cropInfo = this.knowledgeBase.crops[currentCrop];
      return `For ${currentCrop} cultivation, optimal growing season is ${cropInfo.growing_season}. Water requirement is ${cropInfo.water_needs}. Monitor weather patterns closely during flowering and grain filling stages for best yields.`;
    }
    
    return "Weather plays a crucial role in agriculture. Monitor rainfall patterns, temperature fluctuations, and humidity levels. Consider weather-based crop insurance for risk management.";
  }

  generateHarvestResponse(userType, context) {
    const { currentCrop } = context;
    
    if (currentCrop && this.knowledgeBase.crops[currentCrop]) {
      const cropInfo = this.knowledgeBase.crops[currentCrop];
      return `For ${currentCrop}, harvest when you observe: ${cropInfo.harvest_indicators}. ${userType === 'farmer' ? 'Timing is crucial - harvest too early reduces yield, too late affects quality.' : 'Quality assessment is key for good market prices.'}`;
    }
    
    return null;
  }
}

module.exports = AgriChatService;