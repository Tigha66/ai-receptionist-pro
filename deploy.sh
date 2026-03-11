#!/bin/bash

echo "🚀 Deploying AI Receptionist Pro to Vercel..."
echo ""

# Check if vercel CLI is available
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Login to Vercel
echo ""
echo "🔐 Please login to Vercel:"
vercel login

# Deploy
echo ""
echo "🚀 Deploying..."
vercel --prod

echo ""
echo "✅ Deployment complete!"
echo "📝 Add your environment variables in the Vercel dashboard:"
echo "   - OPENCLAW_API_URL"
echo "   - OPENCLAW_API_KEY"
echo "   - DATABASE_PATH=/tmp/db.json"
