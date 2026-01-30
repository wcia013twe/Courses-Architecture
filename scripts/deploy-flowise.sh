#!/bin/bash

# Flowise Integration Deployment Script
# This script deploys the Flowise chat edge function to Supabase

set -e  # Exit on error

echo "🚀 Deploying Flowise Integration to Supabase"
echo "=============================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo -e "${RED}❌ Supabase CLI is not installed${NC}"
    echo "Install it with: npm install -g supabase"
    exit 1
fi

echo -e "${GREEN}✅ Supabase CLI found${NC}"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ .env file not found${NC}"
    exit 1
fi

# Load environment variables
source .env

# Check required variables
if [ -z "$FLOWISE_KEY" ]; then
    echo -e "${RED}❌ FLOWISE_KEY not found in .env${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Environment variables loaded${NC}"
echo ""

# Prompt for Flowise configuration
echo -e "${YELLOW}Please provide the following Flowise configuration:${NC}"
echo ""

read -p "Flowise API URL (e.g., https://your-flowise.com/api/v1/prediction): " FLOWISE_URL
read -p "Flowise Chatflow ID (optional, press Enter to skip): " CHATFLOW_ID

echo ""
echo "Configuration:"
echo "  API Key: ${FLOWISE_KEY:0:10}..."
echo "  API URL: $FLOWISE_URL"
if [ -n "$CHATFLOW_ID" ]; then
    echo "  Chatflow ID: $CHATFLOW_ID"
else
    echo "  Chatflow ID: (not set - will be required in requests)"
fi
echo ""

read -p "Continue with deployment? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 0
fi

echo ""
echo "Step 1: Setting Supabase secrets..."
echo "------------------------------------"

# Set secrets
echo "Setting FLOWISE_API_KEY..."
echo "$FLOWISE_KEY" | supabase secrets set FLOWISE_API_KEY --stdin

echo "Setting FLOWISE_API_URL..."
echo "$FLOWISE_URL" | supabase secrets set FLOWISE_API_URL --stdin

if [ -n "$CHATFLOW_ID" ]; then
    echo "Setting FLOWISE_CHATFLOW_ID..."
    echo "$CHATFLOW_ID" | supabase secrets set FLOWISE_CHATFLOW_ID --stdin
fi

echo -e "${GREEN}✅ Secrets configured${NC}"
echo ""

echo "Step 2: Deploying edge function..."
echo "-----------------------------------"

# Deploy function
supabase functions deploy flowise-chat

echo ""
echo -e "${GREEN}✅ Function deployed successfully!${NC}"
echo ""

# Get project ref from .env
PROJECT_ID="${VITE_SUPABASE_PROJECT_ID}"

if [ -n "$PROJECT_ID" ]; then
    FUNCTION_URL="https://${PROJECT_ID}.supabase.co/functions/v1/flowise-chat"
    echo "Function URL:"
    echo "  $FUNCTION_URL"
    echo ""
fi

echo "Step 3: Testing deployment..."
echo "------------------------------"

if [ -n "$PROJECT_ID" ] && [ -n "$VITE_SUPABASE_PUBLISHABLE_KEY" ]; then
    echo "Testing with curl..."

    TEST_RESPONSE=$(curl -s -X POST \
        "https://${PROJECT_ID}.supabase.co/functions/v1/flowise-chat" \
        -H "Authorization: Bearer ${VITE_SUPABASE_PUBLISHABLE_KEY}" \
        -H "Content-Type: application/json" \
        -d '{"question": "Hello, this is a test message"}' \
        2>&1)

    echo "Response:"
    echo "$TEST_RESPONSE" | jq . 2>/dev/null || echo "$TEST_RESPONSE"
    echo ""

    if echo "$TEST_RESPONSE" | grep -q "error"; then
        echo -e "${YELLOW}⚠️  Test received an error. Check the response above.${NC}"
        echo "This might be expected if Flowise requires additional configuration."
    else
        echo -e "${GREEN}✅ Test successful!${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Skipping test - missing project configuration${NC}"
fi

echo ""
echo "=============================================="
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo "=============================================="
echo ""
echo "Next steps:"
echo "  1. Test the integration in your app using useFlowiseChat hook"
echo "  2. Check function logs: supabase functions logs flowise-chat"
echo "  3. See FlowiseChatExample.tsx for usage examples"
echo ""
echo "Documentation:"
echo "  docs/FLOWISE_INTEGRATION.md"
echo ""
