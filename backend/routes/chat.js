const express = require('express');
const router = express.Router();
const AgriChatService = require('../services/agriChatService');
const Conversation = require('../models/conversationModel');
const rateLimit = require('express-rate-limit');

// Initialize chat service
const chatService = new AgriChatService();

// Rate limiting for chat endpoint
const chatRateLimit = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 50, // limit each IP to 50 requests per windowMs
  message: {
    error: 'Too many chat requests from this IP, please try again later.',
    retryAfter: 15 * 60 // 15 minutes in seconds
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Input validation middleware
const validateChatInput = (req, res, next) => {
  const { message, userType, sessionId } = req.body;

  // Validate required fields
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({
      error: 'Message is required and must be a non-empty string'
    });
  }

  if (!userType || !['farmer', 'merchant', 'consumer'].includes(userType)) {
    return res.status(400).json({
      error: 'Valid userType is required (farmer, merchant, or consumer)'
    });
  }

  if (!sessionId || typeof sessionId !== 'string') {
    return res.status(400).json({
      error: 'SessionId is required and must be a string'
    });
  }

  // Sanitize message (basic protection)
  req.body.message = message.trim().substring(0, 1000); // Limit message length

  next();
};

// POST: Send message to chatbot
router.post('/message', chatRateLimit, validateChatInput, async (req, res) => {
  try {
    const { message, userType, sessionId, context = {} } = req.body;

    let conversation = null;
    
    // Try to use MongoDB if available
    if (process.env.MONGODB_URI && require('mongoose').connection.readyState === 1) {
      // Find or create conversation
      conversation = await Conversation.findOne({ sessionId });
      
      if (!conversation) {
        conversation = new Conversation({
          sessionId,
          userType,
          messages: [],
          context: {
            currentCrop: context.currentCrop || 'rice',
            currentTimeRange: context.currentTimeRange || 'week',
            userPreferences: {},
            sessionData: {}
          }
        });
      }

      // Update conversation context if provided
      if (Object.keys(context).length > 0) {
        await conversation.updateContext(context);
      }

      // Add user message to conversation
      await conversation.addMessage('user', message, { 
        timestamp: new Date(),
        userType,
        context 
      });
    }

    // Get conversation context for AI response
    const conversationContext = conversation ? conversation.context : {
      currentCrop: context.currentCrop || 'rice',
      currentTimeRange: context.currentTimeRange || 'week'
    };

    // Get recent conversation history for context (or empty array if no MongoDB)
    const recentMessages = conversation ? conversation.getRecentMessages(8) : [];
    const messages = recentMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    // Add current user message to the messages array for AI processing
    messages.push({
      role: 'user',
      content: message
    });

    // Try quick response first
    let response = chatService.generateQuickResponse(message, userType, conversationContext);
    
    if (!response) {
      // Generate AI response
      const aiResponse = await chatService.generateResponse(messages, userType, conversationContext);
      
      if (!aiResponse.success) {
        return res.status(500).json({
          error: 'Failed to generate response',
          message: aiResponse.message,
          retryable: true
        });
      }
      
      response = aiResponse.message;
    }

    // Add assistant response to conversation if MongoDB is available
    if (conversation) {
      await conversation.addMessage('assistant', response, {
        timestamp: new Date(),
        generatedBy: response.includes('Based on current market') ? 'quick_response' : 'ai_service'
      });
    }

    res.json({
      message: response,
      sessionId,
      messageId: conversation ? conversation.messages[conversation.messages.length - 1]._id : Date.now(),
      timestamp: new Date().toISOString(),
      context: conversationContext,
      persistenceMode: conversation ? 'mongodb' : 'memory-only'
    });

  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Sorry, I encountered an issue. Please try again.',
      retryable: true
    });
  }
});

// GET: Retrieve conversation history
router.get('/conversation/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50 } = req.query;

    // Check if MongoDB is available
    if (!process.env.MONGODB_URI || require('mongoose').connection.readyState !== 1) {
      return res.json({
        messages: [],
        context: {},
        sessionId,
        persistenceMode: 'memory-only',
        note: 'Conversation history not available in memory-only mode'
      });
    }

    const conversation = await Conversation.findOne({ sessionId });
    
    if (!conversation) {
      return res.json({
        messages: [],
        context: {},
        sessionId,
        persistenceMode: 'mongodb'
      });
    }

    const messages = conversation.messages.slice(-parseInt(limit));

    res.json({
      messages: messages.map(msg => ({
        id: msg._id,
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp,
        metadata: msg.metadata
      })),
      context: conversation.context,
      sessionId,
      totalMessages: conversation.messages.length,
      persistenceMode: 'mongodb'
    });

  } catch (error) {
    console.error('Conversation Retrieval Error:', error);
    res.status(500).json({
      error: 'Failed to retrieve conversation history'
    });
  }
});

// PUT: Update conversation context
router.put('/conversation/:sessionId/context', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { context } = req.body;

    if (!context || typeof context !== 'object') {
      return res.status(400).json({
        error: 'Context must be a valid object'
      });
    }

    let conversation = await Conversation.findOne({ sessionId });
    
    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found'
      });
    }

    await conversation.updateContext(context);

    res.json({
      message: 'Context updated successfully',
      context: conversation.context,
      sessionId
    });

  } catch (error) {
    console.error('Context Update Error:', error);
    res.status(500).json({
      error: 'Failed to update conversation context'
    });
  }
});

// DELETE: Clear conversation history
router.delete('/conversation/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const result = await Conversation.deleteOne({ sessionId });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({
        error: 'Conversation not found'
      });
    }

    res.json({
      message: 'Conversation cleared successfully',
      sessionId
    });

  } catch (error) {
    console.error('Conversation Deletion Error:', error);
    res.status(500).json({
      error: 'Failed to clear conversation'
    });
  }
});

// GET: Chat service health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'AgriChat API',
    timestamp: new Date().toISOString(),
    features: {
      openai: !!process.env.OPENAI_API_KEY,
      mongodb: !!process.env.MONGODB_URI,
      rateLimit: true,
      validation: true
    }
  });
});

module.exports = router;