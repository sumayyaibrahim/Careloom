const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route POST /api/teleconsult/request
 * @desc Create a teleconsultation request (video/voice/chat)
 */
router.post('/request', async (req, res) => {
  const { patientId, doctorId, consultType, reason } = req.body;

  if (!patientId || !consultType) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('teleconsult_sessions')
      .insert([
        { 
          patient_id: patientId, 
          doctor_id: doctorId, 
          status: 'pending', 
          consult_type: consultType, // 'video', 'voice', 'chat'
          reason: reason,
          requested_at: new Date().toISOString()
        }
      ]);

    if (error) throw error;
    res.status(201).json({ message: 'Teleconsultation request created' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/teleconsult/status/:patientId
 * @desc Get status of teleconsultation sessions
 */
router.get('/status/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    const { data, error } = await supabase
      .from('teleconsult_sessions')
      .select('*')
      .eq('patient_id', patientId)
      .order('requested_at', { ascending: false })
      .limit(5);

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
