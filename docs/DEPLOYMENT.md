# Deployment Guide 🚀

## Quick Deploy Options

### Option 1: Railway (Easiest)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway init
railway up
```

**Environment Variables to Set:**
- `PORT=3000`
- `OPENCLAW_API_URL` (your OpenClaw instance)
- `OPENCLAW_API_KEY`
- `JWT_SECRET` (generate random string)

**Estimated Cost:** $5-20/month

---

### Option 2: Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

**Note:** Vercel is serverless - you'll need to:
- Use Vercel Postgres instead of SQLite
- Adjust server.js for serverless functions

**Estimated Cost:** Free tier available, $20/month for Pro

---

### Option 3: DigitalOcean Droplet (Full Control)

```bash
# SSH into your droplet
ssh root@your-droplet-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# Clone your repo
git clone https://github.com/your-username/ai-receptionist-pro.git
cd ai-receptionist-pro

# Install dependencies
npm install --production

# Setup PM2 for process management
npm install -g pm2

# Initialize database
npm run init-db

# Start with PM2
pm2 start server.js --name ai-receptionist
pm2 save
pm2 startup
```

**Setup Nginx Reverse Proxy:**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Setup SSL with Let's Encrypt:**

```bash
apt-get install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

**Estimated Cost:** $6-12/month (Droplet) + domain

---

### Option 4: Docker

```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  ai-receptionist:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - OPENCLAW_API_URL=http://host.docker.internal:8080
      - DATABASE_PATH=/app/data/receptionist.db
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

```bash
# Build and run
docker-compose up -d
```

---

## Production Checklist

### Security
- [ ] Change all default passwords/secrets
- [ ] Enable HTTPS (SSL certificate)
- [ ] Set up firewall (UFW)
- [ ] Enable automatic security updates
- [ ] Set up fail2ban for brute force protection
- [ ] Review CORS settings
- [ ] Enable rate limiting on API endpoints

### Performance
- [ ] Set up CDN for static assets (Cloudflare)
- [ ] Enable gzip compression
- [ ] Set up database backups
- [ ] Configure logging (Winston/Morgan)
- [ ] Set up monitoring (Uptime Kuma, Sentry)

### Reliability
- [ ] Set up automatic restarts (PM2/systemd)
- [ ] Configure health check endpoints
- [ ] Set up database replication (if using PostgreSQL)
- [ ] Create disaster recovery plan
- [ ] Test backup restoration

### Compliance
- [ ] Add privacy policy page
- [ ] Add terms of service
- [ ] Implement call recording consent (legal requirement in many regions)
- [ ] GDPR compliance (data export/deletion)
- [ ] PCI DSS (if handling payments)

---

## Twilio Configuration

### Setup Twilio Webhook

1. **Get Twilio Phone Number**
   - Buy a number from twilio.com/console/phone-numbers
   - Cost: ~$1/month + usage

2. **Configure Webhook**
   ```
   Voice → Configure With → Webhooks, TwiML Bins, Functions, Studio, Proxy
   A Call Comes In: https://your-domain.com/api/twilio/webhook
   ```

3. **Create TwiML Bin** (Alternative to webhook)
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <Response>
     <Say voice="alice">Thank you for calling! Please hold while I connect you.</Say>
     <Redirect>https://your-domain.com/api/twilio/handle</Redirect>
   </Response>
   ```

4. **Add Twilio Handler to server.js:**
   ```javascript
   app.post('/api/twilio/webhook', (req, res) => {
     const twiml = new twilio.twiml.VoiceResponse();
     twiml.say('Thank you for calling! How can I help you today?');
     twiml.gather({
       input: 'speech',
       action: '/api/twilio/handle-speech',
       timeout: 5
     });
     res.type('text/xml');
     res.send(twiml.toString());
   });
   ```

### Twilio Pricing
- Phone number: ~$1/month
- Incoming calls: ~$0.013/minute
- Outgoing calls: ~$0.013/minute
- Speech recognition: ~$0.03/minute

**Example:** 1000 minutes/month = ~$43/month

---

## VAPI Configuration (Alternative to Twilio)

VAPI (vapi.ai) provides AI voice calls out of the box:

1. **Create Account** at vapi.ai
2. **Create Workflow** with your AI prompts
3. **Get API Key** from dashboard
4. **Add to .env:**
   ```env
   VAPI_API_KEY=your-vapi-key
   VAPI_WORKFLOW_ID=your-workflow-id
   ```

5. **Update server.js** to use VAPI webhook:
   ```javascript
   app.post('/api/vapi/webhook', async (req, res) => {
     const { message, call } = req.body;
     // Process with OpenClaw
     const response = await callOpenClaw({ message, context: call });
     res.json({ response: response.response });
   });
   ```

**VAPI Pricing:**
- Starter: $0.03/minute
- Pro: Custom pricing
- Includes: Speech-to-text, TTS, AI orchestration

---

## Monitoring & Alerts

### Uptime Monitoring
- **Uptime Kuma** (self-hosted, free)
- **UptimeRobot** (free tier: 50 monitors)
- **Pingdom** (paid, enterprise)

### Error Tracking
- **Sentry** (free tier: 5K errors/month)
- **LogRocket** (session replay)

### Analytics
- **Google Analytics** (landing page)
- **Mixpanel** (user behavior)
- **Custom dashboard** (built-in)

### Alerts Setup
```javascript
// Add to server.js
const nodemailer = require('nodemailer');

async function sendAlert(subject, message) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: 'alerts@your-domain.com',
    to: 'admin@your-domain.com',
    subject,
    text: message
  });
}

// Usage example
process.on('uncaughtException', async (err) => {
  await sendAlert('🚨 Critical Error', err.message);
  process.exit(1);
});
```

---

## Scaling Strategy

### Phase 1: 0-10 Customers
- Single server (Railway/DigitalOcean)
- SQLite database
- Manual deployment
- **Cost:** $10-20/month

### Phase 2: 10-50 Customers
- Load balancer + 2 servers
- PostgreSQL database
- Automated CI/CD
- Redis caching
- **Cost:** $50-100/month

### Phase 3: 50-200 Customers
- Kubernetes cluster
- Database replication
- Multi-region deployment
- Dedicated support infrastructure
- **Cost:** $200-500/month

### Phase 4: 200+ Customers
- Microservices architecture
- Separate services: calls, bookings, analytics
- Enterprise infrastructure
- **Cost:** $1000+/month

---

## Troubleshooting

### Common Issues

**Database Locked:**
```bash
# Check for locked database
lsof | grep receptionist.db

# Kill process if needed
kill -9 <PID>
```

**Port Already in Use:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>

# Or change port in .env
PORT=3001
```

**OpenClaw Connection Failed:**
```bash
# Test connection
curl http://localhost:8080/api/health

# Check OpenClaw is running
openclaw status
```

**Memory Issues:**
```bash
# Monitor memory
pm2 monit

# Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

---

## Support

For deployment issues:
1. Check logs: `pm2 logs` or `docker-compose logs`
2. Review error messages
3. Check environment variables
4. Test database connection
5. Verify OpenClaw connectivity

**Need help?** Open an issue on GitHub or contact tigha66.
