const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route POST /api/symptoms/log
 * @desc Log patient symptoms
 */
router.post('/log', async (req, res) => {
  const { patientId, symptomName, severity, notes, reportedAt } = req.body;

  if (!patientId || !symptomName || severity === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('symptoms_logs')
      .insert([
        { 
          patient_id: patientId, 
          symptom_name: symptomName, 
          severity: parseInt(severity), // scale 1-10
          notes,
          reported_at: reportedAt || new Date().toISOString()
        }
      ]);

    if (error) throw error;
    res.status(201).json({ message: 'Symptom logged successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/symptoms/history/:patientId
 * @desc Get symptom history for a patient
 */
router.get('/history/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    const { data, error } = await supabase
      .from('symptoms_logs')
      .select('*')
      .eq('patient_id', patientId)
      .order('reported_at', { ascending: false });

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
