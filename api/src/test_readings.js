const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
const patientId = '251a1552-6b7a-4068-8fa5-8262479fede2';

async function testVitalsReadings() {
  console.log('--- Testing Vitals Readings Insert ---');
  const { data, error } = await supabase
    .from('vitals_readings')
    .insert([{
      patient_id: patientId,
      metric: 'Blood Pressure',
      value: '150',
      unit: 'mmHg',
      recorded_at: new Date().toISOString(),
      tenant_id: '8382b986-49fe-4762-b7f9-22d7ae3b447a' // Using the ID found in existing data
    }])
    .select();

  if (error) {
    console.error('Insert failed:', error.message);
  } else {
    console.log('Insert successful:', data);
  }
}

testVitalsReadings();
