/**
 * AI Receptionist Pro - Main Server
 * Professional call handling & booking service powered by OpenClaw
 */

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Initialize lowdb
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const adapter = new FileSync(process.env.DATABASE_PATH || './data/db.json');
const db = low(adapter);

// Initialize database with default structure
db.defaults({
  businesses: [],
  calls: [],
  appointments: [],
  conversations: [],
  users: []
}).write();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ==================== Helper Functions ====================

function getBusiness(slug) {
  return db.get('businesses').find({ slug }).value();
}

function getCall(id) {
  return db.get('calls').find({ id }).value();
}

function generateId() {
  return uuidv4().split('-')[0];
}

// ==================== API Routes ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Business management
app.post('/api/businesses', (req, res) => {
  try {
    const { name, slug, phone, email, timezone = 'UTC', settings = {} } = req.body;
    
    const business = {
      id: generateId(),
      name,
      slug,
      phone,
      email,
      timezone,
      settings,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.get('businesses').push(business).write();
    res.json({ id: business.id, slug });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/businesses/:slug', (req, res) => {
  const business = getBusiness(req.params.slug);
  if (!business) return res.status(404).json({ error: 'Business not found' });
  res.json(business);
});

// Call handling (Twilio/VAPI webhooks)
app.post('/api/calls/incoming', async (req, res) => {
  try {
    const { business_slug, caller_number, caller_name = 'Unknown' } = req.body;
    const business = getBusiness(business_slug);
    if (!business) return res.status(404).json({ error: 'Business not found' });

    const call = {
      id: generateId(),
      business_id: business.id,
      business_slug: business.slug,
      caller_number,
      caller_name,
      duration: 0,
      recording_url: null,
      transcript: null,
      status: 'in_progress',
      booked_appointment: false,
      notes: '',
      createdAt: new Date().toISOString()
    };
    
    db.get('calls').push(call).write();
    
    // Emit real-time event
    io.to(`business:${business.id}`).emit('call:started', {
      callId: call.id,
      caller_number,
      caller_name,
      timestamp: call.createdAt
    });

    res.json({ callId: call.id, status: 'in_progress' });
  } catch (error) {
    console.error('Call incoming error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/calls/:id/end', async (req, res) => {
  try {
    const { duration, recording_url, transcript, notes } = req.body;
    const { id } = req.params;
    
    const call = db.get('calls').find({ id }).value();
    if (!call) return res.status(404).json({ error: 'Call not found' });
    
    call.duration = duration || 0;
    call.recording_url = recording_url;
    call.transcript = transcript;
    call.status = 'completed';
    call.notes = notes || '';
    call.updatedAt = new Date().toISOString();
    
    db.get('calls').find({ id }).assign(call).write();
    
    io.to(`business:${call.business_id}`).emit('call:ended', {
      callId: id,
      duration: call.duration,
      timestamp: new Date().toISOString()
    });

    res.json({ status: 'completed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI Conversation endpoint (OpenClaw integration)
app.post('/api/conversation', async (req, res) => {
  try {
    const { call_id, message, context } = req.body;
    
    // Get call and business
    const call = db.get('calls').find({ id: call_id }).value();
    if (!call) return res.status(404).json({ error: 'Call not found' });
    
    const business = getBusiness(call.business_slug);
    
    // Store user message
    const userMsg = {
      id: generateId(),
      call_id,
      role: 'user',
      message,
      createdAt: new Date().toISOString()
    };
    db.get('conversations').push(userMsg).write();

    // Call OpenClaw for AI response
    const openclawResponse = await callOpenClaw({
      message,
      context: {
        ...context,
        business: business.name,
        caller: call.caller_name,
        phone: call.caller_number
      }
    });

    // Store AI response
    const aiMsg = {
      id: generateId(),
      call_id,
      role: 'assistant',
      message: openclawResponse.response,
      createdAt: new Date().toISOString()
    };
    db.get('conversations').push(aiMsg).write();

    // Check if appointment was booked
    if (openclawResponse.appointment) {
      const appointment = {
        id: generateId(),
        business_id: business.id,
        business_slug: business.slug,
        customer_name: openclawResponse.appointment.customer_name || call.caller_name,
        customer_phone: openclawResponse.appointment.customer_phone || call.caller_number,
        customer_email: openclawResponse.appointment.customer_email,
        service_type: openclawResponse.appointment.service_type,
        appointment_date: openclawResponse.appointment.datetime,
        duration: openclawResponse.appointment.duration || 30,
        status: 'confirmed',
        notes: openclawResponse.appointment.notes,
        createdAt: new Date().toISOString()
      };
      
      db.get('appointments').push(appointment).write();
      
      // Update call to mark appointment booked
      call.booked_appointment = true;
      db.get('calls').find({ id: call_id }).assign(call).write();
      
      io.to(`business:${business.id}`).emit('appointment:booked', {
        appointmentId: appointment.id,
        ...appointment
      });
    }

    res.json({ response: openclawResponse.response, appointment: openclawResponse.appointment });
  } catch (error) {
    console.error('Conversation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Appointments
app.get('/api/businesses/:slug/appointments', (req, res) => {
  const business = getBusiness(req.params.slug);
  if (!business) return res.status(404).json({ error: 'Business not found' });
  
  const appointments = db.get('appointments')
    .filter({ business_slug: req.params.slug })
    .filter(a => new Date(a.appointment_date) >= new Date())
    .orderBy('appointment_date', 'asc')
    .value();
    
  res.json(appointments);
});

app.get('/api/businesses/:slug/slots', (req, res) => {
  const business = getBusiness(req.params.slug);
  if (!business) return res.status(404).json({ error: 'Business not found' });
  
  // Generate next 7 days of 30-min slots
  const slots = [];
  const now = new Date();
  const existingAppointments = db.get('appointments')
    .filter({ business_slug: req.params.slug })
    .filter(a => a.status !== 'cancelled')
    .value();
  
  for (let i = 1; i <= 336; i++) { // 7 days * 24 hours * 2 slots/hour
    const slot = new Date(now.getTime() + i * 30 * 60 * 1000);
    const slotStr = slot.toISOString();
    
    // Check if slot is already booked
    const isBooked = existingAppointments.some(a => 
      Math.abs(new Date(a.appointment_date).getTime() - slot.getTime()) < 30 * 60 * 1000
    );
    
    if (!isBooked) {
      slots.push(slotStr);
    }
  }
  
  res.json({ available: slots.slice(0, 50) }); // Return first 50 available slots
});

// Analytics
app.get('/api/businesses/:slug/analytics', (req, res) => {
  const business = getBusiness(req.params.slug);
  if (!business) return res.status(404).json({ error: 'Business not found' });
  
  const calls = db.get('calls').filter({ business_slug: req.params.slug }).value();
  const appointments = db.get('appointments').filter({ business_slug: req.params.slug }).value();
  
  const totalCalls = calls.length;
  const totalAppointments = appointments.length;
  const conversionRate = totalCalls > 0 ? ((totalAppointments / totalCalls) * 100).toFixed(2) : 0;
  
  const avgDuration = calls.length > 0 
    ? Math.round(calls.reduce((sum, c) => sum + (c.duration || 0), 0) / calls.length)
    : 0;
  
  const analytics = {
    total_calls: totalCalls,
    total_appointments: totalAppointments,
    conversion_rate: conversionRate,
    avg_duration: avgDuration,
    recent_calls: calls.slice(-10).reverse(),
    upcoming_appointments: appointments.filter(a => new Date(a.appointment_date) > new Date()).slice(0, 10)
  };
  
  res.json(analytics);
});

// Get all calls for a business
app.get('/api/businesses/:slug/calls', (req, res) => {
  const business = getBusiness(req.params.slug);
  if (!business) return res.status(404).json({ error: 'Business not found' });
  
  const calls = db.get('calls')
    .filter({ business_slug: req.params.slug })
    .orderBy('createdAt', 'desc')
    .value();
    
  res.json(calls);
});

// ==================== OpenClaw Integration ====================

async function callOpenClaw({ message, context }) {
  const OPENCLAW_URL = process.env.OPENCLAW_API_URL || 'http://localhost:8080';
  
  // Build system prompt for receptionist
  const systemPrompt = `You are a professional AI receptionist for ${context.business}. 
Your role:
1. Greet callers warmly and professionally
2. Answer questions about services
3. Book appointments when requested
4. Take messages if needed
5. Be friendly, helpful, and concise

Current caller: ${context.caller} (${context.phone})

If the caller wants to book an appointment, respond with JSON at the end:
{"appointment": {"customer_name": "...", "customer_phone": "...", "customer_email": "...", "service_type": "...", "datetime": "ISO8601", "duration": 30, "notes": "..."}}

Keep responses conversational and natural. Speak like a real human receptionist.`;

  try {
    // Call OpenClaw API
    const response = await fetch(`${OPENCLAW_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENCLAW_API_KEY || 'demo-key'}`
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        context: { business: context.business }
      })
    });

    const data = await response.json();
    const aiResponse = data.response || data.message || "I'd be happy to help you with that!";
    
    // Parse appointment booking if present
    let appointment = null;
    const jsonMatch = aiResponse.match(/\{[^}]*"appointment"[^}]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.appointment) {
          appointment = parsed.appointment;
        }
      } catch (e) {
        console.log('No appointment JSON found');
      }
    }

    return { response: aiResponse.replace(jsonMatch?.[0] || '', '').trim(), appointment };
  } catch (error) {
    console.error('OpenClaw call failed:', error);
    // Fallback response
    return { 
      response: "Thank you for calling! I'm here to help. Could you tell me more about what you need?",
      appointment: null
    };
  }
}

// ==================== Real-time Events ====================

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('business:join', (businessId) => {
    socket.join(`business:${businessId}`);
    console.log(`Client joined business:${businessId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ==================== Serve Frontend ====================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/dashboard/:slug', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// ==================== Start Server ====================

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🤖 AI Receptionist Pro running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`📞 API: http://localhost:${PORT}/api`);
  console.log(`💾 Database: ${process.env.DATABASE_PATH || './data/db.json'}`);
});

module.exports = app;
