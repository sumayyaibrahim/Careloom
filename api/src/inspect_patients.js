const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function inspectPatients() {
  console.log('--- Inspecting Patients Table Columns ---');
  
  // Try to use common names to find the patient I just "onboarded"
  const patientId = '251a1552-6b7a-4068-8fa5-8262479fede2';
  
  // 1. Check if patient exists in any likely table
  const tables = ['patients', 'patient_profiles', 'users', 'tenant_users'];
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').eq('id', patientId).single();
    if (data) {
        console.log(`✅ Found patient in "${table}":`, Object.keys(data));
    } else {
        console.log(`❌ Patient not found in "${table}"${error ? ': ' + error.message : ''}`);
    }
  }

  // 2. Try to get all columns from information_schema via a trick 
  // (PostgREST doesn't usually allow this directly, but sometimes RPCs are available)
  // Instead, I'll try to insert a record with a missing required field to see the error message 
  // which sometimes lists possible columns.
}

inspectPatients();
