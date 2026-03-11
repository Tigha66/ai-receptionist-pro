# AI Receptionist Pro 🤖📞

**Professional 24/7 AI Call Handling & Appointment Booking Service**

A complete, production-ready SaaS application powered by OpenClaw that handles phone calls, books appointments, and provides real-time analytics — all automatically.

![Dashboard Preview](./docs/dashboard-preview.png)

## ✨ Features

### 🎯 Core Capabilities
- **24/7 Call Answering** - Never miss a call again
- **AI-Powered Conversations** - Context-aware responses via OpenClaw
- **Smart Appointment Booking** - Auto-schedule based on availability
- **Real-Time Dashboard** - Live call monitoring & analytics
- **Multi-Channel Support** - Phone, WhatsApp, Telegram integration
- **Call Recording & Transcripts** - Quality assurance & compliance

### 📊 Business Features
- **Conversion Tracking** - See call-to-booking conversion rates
- **Customer Analytics** - Understand caller behavior
- **Calendar Integration** - Google Calendar sync
- **CRM Integration** - Connect to your existing tools
- **Multi-Business Support** - Manage multiple clients (SaaS ready)
- **Customizable AI Personality** - Match your brand voice

### 🔧 Technical Features
- **WebSocket Real-Time Updates** - Live call notifications
- **RESTful API** - Easy integration with existing systems
- **SQLite Database** - Simple setup, production-ready
- **Twilio Integration** - Professional phone system
- **VAPI Support** - Alternative voice AI provider
- **Responsive Design** - Works on all devices

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenClaw instance (local or cloud)
- Twilio account (for phone calls)

### Installation

```bash
# Clone or navigate to the project
cd ai-receptionist-pro

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials
# - OpenClaw API URL and key
# - Twilio credentials (optional for demo)
# - Database path

# Initialize database with sample data
npm run init-db

# Start the server
npm start
```

### Access the Application

- **Landing Page**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard
- **API**: http://localhost:3000/api

## 📁 Project Structure

```
ai-receptionist-pro/
├── server.js              # Main Express server
├── package.json           # Dependencies & scripts
├── .env.example          # Environment template
├── data/                 # SQLite database (created on init)
├── public/
│   ├── index.html        # Landing page
│   └── dashboard.html    # Admin dashboard
├── scripts/
│   └── init-db.js        # Database initialization
└── README.md             # This file
```

## 🔌 API Endpoints

### Business Management
```
POST   /api/businesses              # Create new business
GET    /api/businesses/:slug        # Get business by slug
GET    /api/businesses/:slug/analytics  # Get business analytics
```

### Call Handling
```
POST   /api/calls/incoming          # New incoming call (Twilio webhook)
POST   /api/calls/:id/end           # End call with transcript
GET    /api/businesses/:slug/calls  # Get call history
```

### Appointments
```
GET    /api/businesses/:slug/appointments  # Get appointments
GET    /api/businesses/:slug/slots         # Get available time slots
POST   /api/appointments                   # Create appointment
```

### AI Conversation
```
POST   /api/conversation            # Send message to OpenClaw AI
```

## 🔧 Configuration

### Environment Variables

```env
# Server
PORT=3000
NODE_ENV=development

# OpenClaw Integration
OPENCLAW_API_URL=http://localhost:8080
OPENCLAW_API_KEY=your-api-key

# Twilio (Phone System)
TWILIO_ACCOUNT_SID=ACxxxx
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890

# Database
DATABASE_PATH=./data/receptionist.db

# JWT Authentication
JWT_SECRET=your-secret-key

# Optional: Email Notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Optional: Google Calendar
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-secret
GOOGLE_CALENDAR_ID=primary
```

## 🎨 Customization

### AI Personality

Edit the system prompt in `server.js` to customize your AI receptionist:

```javascript
const systemPrompt = `You are a professional AI receptionist for ${context.business}. 
Your role:
1. Greet callers warmly and professionally
2. Answer questions about services
3. Book appointments when requested
4. Take messages if needed
5. Be friendly, helpful, and concise
`;
```

### Branding

Update the landing page (`public/index.html`) and dashboard (`public/dashboard.html`) with:
- Your logo
- Brand colors (Tailwind CSS classes)
- Custom copy and pricing

### Integrations

Add new integrations by extending the webhook handlers in `server.js`:

```javascript
// Example: Add Slack notifications
app.post('/api/integrations/slack', async (req, res) => {
  // Send call notifications to Slack
});
```

## 💰 Monetization (MRR Model)

### Pricing Tiers

| Plan | Price/Month | Features |
|------|-------------|----------|
| **Starter** | $99 | 500 calls, basic booking, email support |
| **Professional** | $249 | Unlimited calls, CRM, priority support |
| **Enterprise** | $499 | Multi-location, custom AI, SLA |

### Revenue Potential
- 10 clients × $249/mo = **$2,490 MRR**
- 50 clients × $249/mo = **$12,450 MRR**
- 100 clients × $249/mo = **$24,900 MRR**

### Go-to-Market Strategy
1. **Pick a niche** (dentists, law firms, gyms, etc.)
2. **Build landing page** for that vertical
3. **Cold outreach** + demo calls
4. **Case studies** from early customers
5. **Scale** with paid ads + referrals

## 🛡️ Security Considerations

- **JWT Authentication** - Secure dashboard access
- **Input Validation** - Sanitize all user inputs
- **Rate Limiting** - Prevent API abuse
- **Call Recording Consent** - Comply with local laws
- **Data Encryption** - Encrypt sensitive data at rest
- **HTTPS** - Use SSL in production

## 📈 Scaling

### For Production:

1. **Database**: Upgrade to PostgreSQL for multi-tenant support
2. **Caching**: Add Redis for session management
3. **Queue**: Use Bull/Redis for async tasks (transcripts, emails)
4. **Monitoring**: Add Sentry for error tracking
5. **Deployment**: Docker + Kubernetes or Vercel/Railway
6. **CDN**: Serve static assets via Cloudflare

## 🤝 OpenClaw Integration

This app uses OpenClaw for AI conversations. The integration:

1. Receives caller speech (via Twilio/VAPI)
2. Sends to OpenClaw with context
3. Gets AI response
4. Converts to speech (TTS)
5. Plays to caller

**Benefits:**
- Context-aware conversations
- Learns from past interactions
- Customizable personality
- Multi-language support

## 📝 License

MIT License - feel free to use for commercial projects!

## 🙏 Credits

Built with:
- [OpenClaw](https://openclaw.ai) - AI orchestration
- [Express.js](https://expressjs.com) - Web framework
- [Socket.io](https://socket.io) - Real-time updates
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [Better SQLite3](https://github.com/WiseLibs/better-sqlite3) - Database

---

**Ready to launch?** Start with the demo, customize for your niche, and start charging! 🚀

For support or questions, reach out to tigha66 on GitHub.
