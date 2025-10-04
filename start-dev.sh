#!/bin/bash

# AgriMarket Intelligence - Development Setup Script
echo "🌾 Starting AgriMarket Intelligence Platform..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install npm${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js and npm are installed${NC}"

# Check if .env file exists in backend
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠️  No .env file found in backend. Creating from template...${NC}"
    cp backend/.env.example backend/.env
    echo -e "${YELLOW}📝 Please update backend/.env with your OpenAI API key${NC}"
fi

# Install backend dependencies
echo -e "${YELLOW}📦 Installing backend dependencies...${NC}"
cd backend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install backend dependencies${NC}"
    exit 1
fi
cd ..

# Install frontend dependencies
echo -e "${YELLOW}📦 Installing frontend dependencies...${NC}"
cd agri-dashboard
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
    exit 1
fi
cd ..

echo -e "${GREEN}✅ All dependencies installed successfully${NC}"

# Check if OpenAI API key is configured
if grep -q "your_openai_api_key_here" backend/.env; then
    echo -e "${YELLOW}⚠️  OpenAI API key not configured. AgriBot will use fallback responses.${NC}"
    echo -e "${YELLOW}   Update OPENAI_API_KEY in backend/.env for full functionality${NC}"
fi

# Start services
echo -e "${GREEN}🚀 Starting services...${NC}"

# Start backend in background
echo -e "${YELLOW}Starting backend server...${NC}"
cd backend
npm start &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend in background
echo -e "${YELLOW}Starting frontend development server...${NC}"
cd agri-dashboard
npm run dev &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
sleep 5

echo -e "${GREEN}✅ AgriMarket Intelligence Platform is starting up!${NC}"
echo ""
echo -e "${GREEN}🌐 Frontend: ${NC}http://localhost:5173"
echo -e "${GREEN}🔧 Backend API: ${NC}http://localhost:5001"
echo -e "${GREEN}🏥 Health Check: ${NC}http://localhost:5001/api/health"
echo ""
echo -e "${YELLOW}💡 To stop the services, press Ctrl+C${NC}"

# Function to cleanup on script exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping services...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✅ Services stopped${NC}"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for user to stop the script
wait