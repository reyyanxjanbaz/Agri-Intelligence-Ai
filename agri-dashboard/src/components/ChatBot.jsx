import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Bot, User } from 'lucide-react';
import axios from 'axios';

const ChatBot = ({ userType, crop, timeRange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send welcome message when chat opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = `Hello! I'm AgriBot, your agricultural intelligence assistant. I see you're interested in ${crop} farming. I can help you with market timing, best practices, and price insights. What would you like to know?`;
      setMessages([{
        id: Date.now(),
        role: 'assistant',
        content: welcomeMessage,
        timestamp: new Date().toISOString()
      }]);
    }
  }, [isOpen, crop]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Simulate API response since we don't have OpenAI key
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const simulatedResponse = getSimulatedResponse(userMessage.content, userType, crop);
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: simulatedResponse,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error('Chat error:', error);
      
      const errorResponse = {
        id: Date.now() + 1,
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again.",
        timestamp: new Date().toISOString(),
        isError: true
      };

      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const getSimulatedResponse = (message, userType, crop) => {
    const lowerMessage = message.toLowerCase();
    
    // Price-related responses
    if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
      return `Based on current market data, ${crop} prices are trending upward. For ${userType}s, I recommend monitoring the next 2-3 days for optimal timing. Current price is around ₹2,500 per quintal with predicted high of ₹2,600.`;
    }
    
    // Weather-related responses
    if (lowerMessage.includes('weather') || lowerMessage.includes('rain')) {
      return `Weather conditions are crucial for ${crop} farming. Based on seasonal patterns, ensure adequate water management. Monsoon timing affects ${crop} quality significantly. Check local weather forecasts regularly.`;
    }
    
    // Timing responses
    if (lowerMessage.includes('when') || lowerMessage.includes('time')) {
      return `For ${crop} as a ${userType}, optimal timing depends on seasonal cycles. Generally, harvesting timing affects market prices. Current market suggests selling within the next week for better returns.`;
    }
    
    // Best practices
    if (lowerMessage.includes('how') || lowerMessage.includes('best')) {
      return `As a ${userType} working with ${crop}, focus on quality storage, proper timing, and market analysis. Consider factors like moisture content, storage facilities, and transportation costs for maximum profit.`;
    }
    
    // Default response
    return `I understand you're asking about ${crop} farming as a ${userType}. While I'd love to provide more detailed insights, I currently have limited connectivity to my full knowledge base. However, I can share that market trends show positive outlook for ${crop} this season.`;
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) {
    return (
      <div className="chatbot-trigger">
        <button
          onClick={() => setIsOpen(true)}
          className="chat-trigger-btn"
          aria-label="Open AgriBot Chat"
        >
          <MessageCircle size={24} />
          <span className="chat-trigger-text">Ask AgriBot</span>
        </button>
      </div>
    );
  }

  return (
    <div className="chatbot-container expanded">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <Bot size={20} className="bot-icon" />
          <div>
            <h3>AgriBot</h3>
            <span className="status-indicator">
              {isLoading ? 'Typing...' : 'Online'}
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="control-btn"
          aria-label="Close chat"
        >
          <X size={16} />
        </button>
      </div>

      {/* Chat Messages */}
      <div className="chat-messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.role} ${message.isError ? 'error' : ''}`}
          >
            <div className="message-avatar">
              {message.role === 'user' ? (
                <User size={16} />
              ) : (
                <Bot size={16} />
              )}
            </div>
            <div className="message-content">
              <div className="message-text">{message.content}</div>
              <div className="message-timestamp">
                {formatTimestamp(message.timestamp)}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="message assistant loading">
            <div className="message-avatar">
              <Bot size={16} />
            </div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="chat-input-container">
        <div className="chat-input-wrapper">
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask AgriBot about ${crop} farming, prices, or market insights...`}
            disabled={isLoading}
            rows={1}
            className="chat-input"
          />
          <button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="send-btn"
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </div>
        
        <div className="chat-context">
          <span className="context-info">
            {userType.charAt(0).toUpperCase() + userType.slice(1)} • {crop}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
