const patientId = '251a1552-6b7a-4068-8fa5-8262479fede2'; 

async function testTargeted() {
  console.log('--- Testing Documents Upload ---');
  try {
    const dRes = await fetch('http://localhost:3000/api/documents/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId, fileName: 'test_prescription.pdf', fileUrl: 'http://test-storage.com/p1.pdf' })
    });
    const dData = await dRes.json();
    console.log('Docs Status:', dRes.status, dData);
  } catch (e) {
    console.error('Docs Error:', e.message);
  }

  console.log('\n--- Testing Password Reset ---');
  try {
    const rRes = await fetch('http://localhost:3000/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test_patient_1774497169164@careloom.com', patientId })
    });
    const rData = await rRes.json();
    console.log('Reset Status:', rRes.status, rData);
  } catch (e) {
    console.error('Reset Error:', e.message);
  }
}

testTargeted();
