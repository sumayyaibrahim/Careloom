const patientId = '251a1552-6b7a-4068-8fa5-8262479fede2';

async function testIntegrated() {
  console.log('--- 1. Testing Documents ---');
  const dInsert = await fetch('http://localhost:3000/api/documents/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ patientId, fileName: 'integrated_test.pdf', fileUrl: 'http://test.com/1.pdf' })
  });
  console.log('Insert Status:', dInsert.status);

  // Directly query Supabase using the Service Role Key (from config) to see if it EXISTS in the DB
  const { createClient } = require('@supabase/supabase-js');
  require('dotenv').config();
  const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  
  const { data: dData, error: dError } = await s.from('documents').select('*');
  console.log('Documents in DB:', dData?.length || 0, dError || '');

  console.log('\n--- 2. Testing Password Reset ---');
  const rInsert = await fetch('http://localhost:3000/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test_patient_1774497169164@careloom.com', patientId })
  });
  console.log('Reset Status:', rInsert.status);

  const { data: rData, error: rError } = await s.from('password_resets').select('*');
  console.log('Resets in DB:', rData?.length || 0, rError || '');
}

testIntegrated();
