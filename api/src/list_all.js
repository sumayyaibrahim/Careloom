const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function listAll() {
  const results = {};
  
  const { data: patients, error: pError } = await supabase.from('patients').select('*').limit(5);
  results.patients = { count: patients ? patients.length : 0, error: pError ? pError.message : null, data: patients };

  const { data: users, error: uError } = await supabase.from('users').select('*').limit(5);
  results.users = { count: users ? users.length : 0, error: uError ? uError.message : null, data: users };

  const { data: readings, error: rError } = await supabase.from('vitals_readings').select('*').limit(5);
  results.vitals_readings = { count: readings ? readings.length : 0, error: rError ? rError.message : null, data: readings };

  fs.writeFileSync('list_results.json', JSON.stringify(results, null, 2));
  console.log('Results written to list_results.json');
}

listAll();
