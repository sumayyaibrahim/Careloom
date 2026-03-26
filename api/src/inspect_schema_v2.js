const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function inspectMore() {
  const results = {};
  const tables = ['medication_schedules', 'vitals_alerts', 'patients'];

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

  // Also try to list ALL tables in public schema via a common RPC if it exists 
  // (unlikely, but I'll try to just check medication_schedules specifically)
  
  fs.writeFileSync('inspect_results_v2.json', JSON.stringify(results, null, 2));
  console.log('Results written to inspect_results_v2.json');
}

inspectMore();
