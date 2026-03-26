const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
const patientId = '251a1552-6b7a-4068-8fa5-8262479fede2';

async function debug() {
  console.log('--- Debugging Patient ---');
  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();

  if (patientError) {
    console.error('Error fetching patient:', patientError.message);
  } else {
    console.log('Patient found:', patient);
  }

  console.log('\n--- Checking Table Columns (Inferred) ---');
  const { data: columns, error: colError } = await supabase
    .from('patients')
    .select('*')
    .limit(1);
    
  if (columns && columns.length > 0) {
    console.log('Columns in patients table:', Object.keys(columns[0]));
  }

  console.log('\n--- Attempting Vitals Insert ---');
  const { data: vital, error: vitalError } = await supabase
    .from('vitals_logs')
    .insert([{
      patient_id: patientId,
      vital_type: 'Debug',
      value: 100,
      unit: 'test'
    }]);

  if (vitalError) {
    console.error('Vitals insert error:', vitalError.message);
  } else {
    console.log('Vitals insert successful');
  }
}

debug();
