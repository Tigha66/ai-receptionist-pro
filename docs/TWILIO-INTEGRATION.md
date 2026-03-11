# Twilio Integration Guide 📞

Complete guide to integrating Twilio for phone call handling.

## Overview

```
Caller → Twilio Phone Number → Twilio Webhook → Your Server → OpenClaw AI → TTS → Caller
```

## Step 1: Twilio Account Setup

### Create Account
1. Go to [twilio.com](https://twilio.com)
2. Sign up for free trial ($15 credit)
3. Verify your phone number

### Get Credentials
From [Twilio Console](https://console.twilio.com):
- **Account SID**: `ACxxxxxxxxxxxxxxxxxxxxxxxx`
- **Auth Token**: `your-auth-token`
- **Phone Number**: `+1234567890`

Add to `.env`:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

## Step 2: Install Twilio SDK

```bash
npm install twilio
```

## Step 3: Add Twilio Routes to server.js

```javascript
const twilio = require('twilio');

// Initialize Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Twilio Webhook - Incoming Call
app.post('/api/twilio/incoming', (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  
  const { From, To, CallSid } = req.body;
  
  // Greet caller
  twiml.say({
    voice: 'alice',
    language: 'en-US'
  }, 'Thank you for calling! Please hold while I connect you to our assistant.');
  
  // Gather speech input
  twiml.gather({
    input: 'speech',
    speechTimeout: 'auto',
    action: `/api/twilio/handle-speech?callSid=${CallSid}&from=${From}`,
    timeout: 5,
    language: 'en-US',
    hints: 'appointment, booking, hours, location, services'
  }, 'How can I help you today?');
  
  // If no input
  twiml.say("I didn't catch that. Let me transfer you to voicemail.");
  
  res.type('text/xml');
  res.send(twiml.toString());
});

// Handle Speech Input
app.post('/api/twilio/handle-speech', async (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  const { SpeechResult, callSid, from } = req.body;
  
  try {
    // Get or create call record
    let call = await getOrCreateCall(callSid, from);
    
    // Send to OpenClaw for AI response
    const aiResponse = await callOpenClaw({
      message: SpeechResult,
      context: {
        callId: call.id,
        caller: from
      }
    });
    
    // Speak AI response
    twiml.say({
      voice: 'alice',
      language: 'en-US'
    }, aiResponse.response);
    
    // Continue conversation
    twiml.gather({
      input: 'speech',
      speechTimeout: 'auto',
      action: `/api/twilio/handle-speech?callSid=${callSid}&from=${from}`,
      timeout: 5,
      language: 'en-US'
    }, 'Is there anything else I can help you with?');
    
    // Store conversation
    await storeConversation(call.id, 'user', SpeechResult);
    await storeConversation(call.id, 'assistant', aiResponse.response);
    
    // Handle appointment booking
    if (aiResponse.appointment) {
      await createAppointment(call.business_id, aiResponse.appointment);
      twiml.say('Perfect! I\'ve booked your appointment. You\'ll receive a confirmation shortly.');
    }
    
  } catch (error) {
    console.error('Twilio handler error:', error);
    twiml.say("I'm sorry, I'm having trouble. Please try again later.");
  }
  
  res.type('text/xml');
  res.send(twiml.toString());
});

// Call Status Callback
app.post('/api/twilio/status', async (req, res) => {
  const { CallStatus, Duration, CallSid } = req.body;
  
  if (CallStatus === 'completed') {
    await updateCall(CallSid, {
      status: 'completed',
      duration: parseInt(Duration) || 0
    });
  }
  
  res.sendStatus(200);
});

// Helper: Get or create call record
async function getOrCreateCall(callSid, from) {
  // Check if call exists
  let call = db.prepare('SELECT * FROM calls WHERE recording_url = ?').get(callSid);
  
  if (!call) {
    // Get business (you might need to determine this differently)
    const business = db.prepare('SELECT * FROM businesses LIMIT 1').get();
    
    const result = db.prepare(`
      INSERT INTO calls (business_id, caller_number, caller_name, recording_url, status)
      VALUES (?, ?, ?, ?, 'in-progress')
    `).run(business.id, from, from, callSid);
    
    call = { id: result.lastInsertRowid, business_id: business.id };
  }
  
  return call;
}
```

## Step 4: Configure Twilio Webhook

### Option A: Twilio Console
1. Go to [Phone Numbers](https://console.twilio.com/us1/develop/phone-numbers/manage/incoming)
2. Click your phone number
3. Under **Voice Configuration**:
   - **A Call Comes In**: Webhook
   - **URL**: `https://your-domain.com/api/twilio/incoming`
   - **HTTP Method**: POST

### Option B: Twilio CLI
```bash
# Install CLI
npm install -g twilio-cli

# Login
twilio login

# Configure phone number
twilio phone-numbers:update +1234567890 \
  --voice-url="https://your-domain.com/api/twilio/incoming"
```

## Step 5: Testing with ngrok (Local Development)

```bash
# Install ngrok
npm install -g ngrok

# Start your server
npm start

# Expose to internet
ngrok http 3000
```

Update Twilio webhook URL to: `https://xxxx-xxxx.ngrok.io/api/twilio/incoming`

## Step 6: Add Call Recording

```javascript
// Add to your TwiML response
twiml.record({
  action: '/api/twilio/recording-complete',
  maxLength: 300, // 5 minutes
  transcribe: true,
  transcribeCallback: '/api/twilio/transcription'
});
```

Handle transcription:
```javascript
app.post('/api/twilio/transcription', async (req, res) => {
  const { TranscriptionText, CallSid } = req.body;
  
  await db.prepare(`
    UPDATE calls SET transcript = ? WHERE recording_url = ?
  `).run(TranscriptionText, CallSid);
  
  res.sendStatus(200);
});
```

## Step 7: Add SMS Support

```javascript
app.post('/api/twilio/sms', async (req, res) => {
  const twiml = new twilio.twiml.MessagingResponse();
  const { From, Body } = req.body;
  
  // Process with OpenClaw
  const response = await callOpenClaw({
    message: Body,
    context: { channel: 'sms', from: From }
  });
  
  twiml.message(response.response);
  res.type('text/xml');
  res.send(twiml.toString());
});

// Send SMS programmatically
async function sendSMS(to, message) {
  await twilioClient.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: to
  });
}
```

## Pricing Breakdown

### Twilio Costs (US Numbers)
- **Phone Number**: $1.00/month
- **Incoming Calls**: $0.013/minute
- **Outgoing Calls**: $0.013/minute
- **Speech Recognition**: $0.03/minute
- **SMS**: $0.0075/message

### Example Monthly Costs
**Scenario:** 500 calls, avg 3 minutes each
- Phone number: $1
- Call time (500 × 3 × $0.013): $19.50
- Speech recognition (500 × 3 × $0.03): $45
- **Total**: ~$65.50/month

**Revenue:** 10 clients × $249 = $2,490/month
**Profit:** $2,424.50/month

## Advanced Features

### Conference Calls
```javascript
twiml.dial().conference({
  beep: true,
  startConferenceOnEnter: true,
  endConferenceOnExit: true
}, 'Support Conference');
```

### Call Queuing
```javascript
twiml.enqueue({
  queueName: 'support-queue',
  waitUrl: '/api/twilio/hold-music'
});
```

### IVR Menu
```javascript
const gather = twiml.gather({
  input: 'dtmf',
  timeout: 10,
  action: '/api/twilio/menu',
  numDigits: 1
});

gather.say('Press 1 for sales, press 2 for support, press 3 for billing');
```

## Troubleshooting

### Webhook Not Receiving Calls
1. Check ngrok is running
2. Verify webhook URL in Twilio console
3. Check server logs
4. Test with curl: `curl -X POST https://your-url/api/twilio/incoming`

### Speech Recognition Not Working
1. Ensure `input: 'speech'` is set
2. Check audio quality
3. Verify language setting
4. Review Twilio logs for errors

### Poor Audio Quality
1. Use high-quality TTS voice
2. Adjust speech timeout
3. Add noise hints
4. Consider upgrading Twilio plan

## Resources

- [Twilio Docs](https://www.twilio.com/docs)
- [Voice API](https://www.twilio.com/docs/voice)
- [TwiML Reference](https://www.twilio.com/docs/voice/twiml)
- [Speech Recognition](https://www.twilio.com/docs/voice/speech-recognition)

---

**Need help?** Check Twilio's support or open an issue on GitHub.
