#!/bin/bash

# Phase 0 Setup Script
# Automates Supabase CLI installation and project setup

set -e  # Exit on error

echo "🚀 Phase 0 Setup - Supabase CLI Installation"
echo "=============================================="
echo ""

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm is required but not found. Please install Node.js first."
    exit 1
fi

# Install Supabase CLI
echo "📦 Installing Supabase CLI globally..."
npm install -g supabase

# Verify installation
echo ""
echo "✅ Checking Supabase CLI installation..."
supabase --version

echo ""
echo "🔗 Next steps:"
echo "1. Run: supabase login"
echo "2. Run: supabase link --project-ref jnszduurxoburrfuzrlg"
echo "3. When prompted, enter your database password from:"
echo "   https://supabase.com/dashboard/project/jnszduurxoburrfuzrlg/settings/database"
echo ""
echo "After linking, run: npm run phase-0:start"
