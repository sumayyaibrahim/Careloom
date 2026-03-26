const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function inspectSchema() {
  const results = {};
  const tablesToProbe = [
    'patients', 'patient_profiles', 'vitals_logs', 'vitals_readings', 
    'medication_schedules', 'patient_medications', 'alerts', 'vitals_alerts',
    'care_plan_tasks', 'patient_program_tasks'
  ];

  for (const table of tablesToProbe) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      results[table] = { exists: false, error: error.message };
    } else {
      results[table] = { 
        exists: true, 
        columns: data.length > 0 ? Object.keys(data[0]) : 'empty' 
      };
    }
  }

  fs.writeFileSync('schema_results.json', JSON.stringify(results, null, 2));
  console.log('Results written to schema_results.json');
}

inspectSchema();
