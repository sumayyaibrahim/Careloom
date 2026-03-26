const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function probeColumns() {
  const tables = ['vitals_alerts', 'medication_schedules', 'patient_program_tasks', 'patients'];
  const results = {};

  for (const table of tables) {
    // Attempt insert with {} to see what columns are required in the error
    const { error } = await supabase.from(table).insert({}).select();
    results[table] = error ? error.message : 'Successfully inserted empty row (unexpected)';
  }

  fs.writeFileSync('column_probes.json', JSON.stringify(results, null, 2));
  console.log('Results written to column_probes.json');
}

probeColumns();
