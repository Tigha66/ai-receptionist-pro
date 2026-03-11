/**
 * Database Initialization Script
 * Creates sample data for demo purposes using lowdb
 */

const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../data/db.json');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('📁 Created data directory:', dataDir);
}

const adapter = new FileSync(dbPath);
const db = low(adapter);

console.log('🗄️  Initializing database...');

// Initialize with sample data
const now = new Date();

const sampleData = {
  businesses: [
    {
      id: 'demo001',
      name: 'Demo Business',
      slug: 'demo',
      phone: '+1 (555) 123-4567',
      email: 'contact@demobusiness.com',
      timezone: 'America/New_York',
      settings: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  
  calls: [
    {
      id: 'call001',
      business_id: 'demo001',
      business_slug: 'demo',
      caller_number: '+1 (555) 987-6543',
      caller_name: 'John Smith',
      duration: 245,
      recording_url: null,
      transcript: 'Caller interested in consultation service',
      status: 'completed',
      booked_appointment: true,
      notes: 'Interested in consultation service',
      createdAt: new Date(now - 2 * 3600000).toISOString()
    },
    {
      id: 'call002',
      business_id: 'demo001',
      business_slug: 'demo',
      caller_number: '+1 (555) 456-7890',
      caller_name: 'Sarah Johnson',
      duration: 180,
      recording_url: null,
      transcript: 'Follow-up appointment requested',
      status: 'completed',
      booked_appointment: true,
      notes: 'Follow-up appointment requested',
      createdAt: new Date(now - 5 * 3600000).toISOString()
    },
    {
      id: 'call003',
      business_id: 'demo001',
      business_slug: 'demo',
      caller_number: '+1 (555) 234-5678',
      caller_name: 'Mike Wilson',
      duration: 320,
      recording_url: null,
      transcript: 'General inquiry, no booking',
      status: 'completed',
      booked_appointment: false,
      notes: 'General inquiry, no booking',
      createdAt: new Date(now - 24 * 3600000).toISOString()
    },
    {
      id: 'call004',
      business_id: 'demo001',
      business_slug: 'demo',
      caller_number: '+1 (555) 345-6789',
      caller_name: 'Emily Davis',
      duration: 156,
      recording_url: null,
      transcript: 'Booked emergency consultation',
      status: 'completed',
      booked_appointment: true,
      notes: 'Booked emergency consultation',
      createdAt: new Date(now - 48 * 3600000).toISOString()
    },
    {
      id: 'call005',
      business_id: 'demo001',
      business_slug: 'demo',
      caller_number: '+1 (555) 567-8901',
      caller_name: 'Unknown',
      duration: 45,
      recording_url: null,
      transcript: 'Wrong number',
      status: 'completed',
      booked_appointment: false,
      notes: 'Wrong number',
      createdAt: new Date(now - 72 * 3600000).toISOString()
    }
  ],
  
  appointments: [
    {
      id: 'appt001',
      business_id: 'demo001',
      business_slug: 'demo',
      customer_name: 'John Smith',
      customer_phone: '+1 (555) 987-6543',
      customer_email: 'john@example.com',
      service_type: 'Initial Consultation',
      appointment_date: new Date(now + 24 * 3600000).toISOString(),
      duration: 60,
      status: 'confirmed',
      notes: 'First-time client',
      createdAt: new Date().toISOString()
    },
    {
      id: 'appt002',
      business_id: 'demo001',
      business_slug: 'demo',
      customer_name: 'Sarah Johnson',
      customer_phone: '+1 (555) 456-7890',
      customer_email: 'sarah@example.com',
      service_type: 'Follow-up',
      appointment_date: new Date(now + 48 * 3600000).toISOString(),
      duration: 30,
      status: 'confirmed',
      notes: 'Previous client',
      createdAt: new Date().toISOString()
    },
    {
      id: 'appt003',
      business_id: 'demo001',
      business_slug: 'demo',
      customer_name: 'Emily Davis',
      customer_phone: '+1 (555) 345-6789',
      customer_email: 'emily@example.com',
      service_type: 'Emergency Consultation',
      appointment_date: new Date(now + 2 * 3600000).toISOString(),
      duration: 45,
      status: 'confirmed',
      notes: 'Urgent matter',
      createdAt: new Date().toISOString()
    },
    {
      id: 'appt004',
      business_id: 'demo001',
      business_slug: 'demo',
      customer_name: 'Robert Brown',
      customer_phone: '+1 (555) 678-9012',
      customer_email: 'robert@example.com',
      service_type: 'General Support',
      appointment_date: new Date(now + 72 * 3600000).toISOString(),
      duration: 30,
      status: 'pending',
      notes: 'Referred by existing client',
      createdAt: new Date().toISOString()
    }
  ],
  
  conversations: [
    {
      id: 'conv001',
      call_id: 'call001',
      role: 'assistant',
      message: 'Thank you for calling Demo Business! How can I help you today?',
      createdAt: new Date(now - 2 * 3600000).toISOString()
    },
    {
      id: 'conv002',
      call_id: 'call001',
      role: 'user',
      message: 'Hi, I\'d like to book an appointment for a consultation',
      createdAt: new Date(now - 2 * 3600000 + 5000).toISOString()
    },
    {
      id: 'conv003',
      call_id: 'call001',
      role: 'assistant',
      message: 'Perfect! I\'d be happy to help you book a consultation. I have availability tomorrow at 2 PM or Wednesday at 10 AM. Which works better for you?',
      createdAt: new Date(now - 2 * 3600000 + 10000).toISOString()
    }
  ],
  
  users: []
};

// Write sample data
db.setState(sampleData).write();

console.log('✅ Database initialized successfully!');
console.log('📊 Sample data inserted:');
console.log('   - 1 business');
console.log('   - 5 calls');
console.log('   - 4 appointments');
console.log('   - 3 conversation messages');
console.log('\n📁 Database location:', dbPath);
console.log('\n🚀 You can now start the server with: npm start');
