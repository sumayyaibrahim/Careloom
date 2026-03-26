const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function inspectFinal() {
  const results = {};
  const tables = ['patient_program_tasks', 'devices', 'consent_logs', 'daily_checkins'];

  for (const table of tables) {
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

  fs.writeFileSync('inspect_final.json', JSON.stringify(results, null, 2));
  console.log('Results written to inspect_final.json');
}

inspectFinal();
