#!/bin/bash

echo "=== AgriMarket Intelligence - Comprehensive System Test ==="
echo "Testing Backend APIs..."

# Test Price API endpoints
echo "Testing Rice Prices:"
curl -s "http://localhost:5001/api/prices/rice" | jq .

echo -e "\nTesting Invalid Crop:"
curl -s "http://localhost:5001/api/prices/invalidcrop" | jq .

echo -e "\nTesting AI Prediction:"
curl -s -X POST "http://localhost:5001/api/ai" \
  -H "Content-Type: application/json" \
  -d '{"historicalPrices": [2400, 2450, 2500]}' | jq .

echo -e "\nTesting Health Check:"
curl -s "http://localhost:5001/api/health" | jq .

echo -e "\n=== Testing Frontend Server ==="
echo "Frontend Status:"
curl -s -I "http://localhost:5173" | head -1

echo -e "\n=== Performance Test ==="
echo "Testing API response times (5 requests):"
for i in {1..5}; do
  start_time=$(date +%s%N)
  curl -s "http://localhost:5001/api/prices/rice" > /dev/null
  end_time=$(date +%s%N)
  duration=$(( (end_time - start_time) / 1000000 ))
  echo "Request $i: ${duration}ms"
done

echo -e "\n✅ System Test Complete!"