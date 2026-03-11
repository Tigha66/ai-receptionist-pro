const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const calls = [];
const appointments = [];
const messages = [];

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.get('/api/stats', (req, res) => {
  res.json({
    totalCalls: calls.length,
    missedCalls: calls.filter(c => c.status === 'missed').length,
    appointments: appointments.length,
    messages: messages.length
  });
});

app.post('/api/call', (req, res) => {
  const call = {
    id: 'call-' + Date.now(),
    from: req.body.from || '+1234567890',
    to: req.body.to || 'Business',
    status: req.body.status || 'answered',
    duration: req.body.duration || 0,
    transcript: req.body.transcript || '',
    timestamp: new Date().toISOString()
  };
  calls.push(call);
  res.json({ success: true, call });
});

app.get('/api/calls', (req, res) => {
  res.json({ calls: calls.reverse() });
});

app.post('/api/appointment', (req, res) => {
  const appt = {
    id: 'appt-' + Date.now(),
    name: req.body.name,
    phone: req.body.phone,
    date: req.body.date,
    time: req.body.time,
    service: req.body.service,
    notes: req.body.notes || '',
    status: 'confirmed'
  };
  appointments.push(appt);
  res.json({ success: true, appointment: appt });
});

app.get('/api/appointments', (req, res) => {
  res.json({ appointments });
});

app.post('/api/message', (req, res) => {
  const msg = {
    id: 'msg-' + Date.now(),
    from: req.body.from,
    content: req.body.content,
    timestamp: new Date().toISOString()
  };
  messages.push(msg);
  res.json({ success: true, message: msg });
});

app.get('/api/messages', (req, res) => {
  res.json({ messages: messages.reverse() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AI Receptionist running on port ${PORT}`));
