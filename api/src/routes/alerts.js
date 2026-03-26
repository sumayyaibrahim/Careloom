const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route GET /api/alerts/:patientId
 * @desc Get pending vitals alerts for a patient
 */
router.get('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    const { data, error } = await supabase
      .from('vitals_alerts')
      .select('*')
      .eq('patient_id', patientId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/alerts/acknowledge
 * @desc Acknowledge a vitals alert
 */
router.post('/acknowledge', async (req, res) => {
  const { alertId, patientId } = req.body;

  if (!alertId || !patientId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('vitals_alerts')
      .update({ 
        status: 'acknowledged'
      })
      .eq('id', alertId)
      .eq('patient_id', patientId);

    if (error) throw error;
    res.status(200).json({ message: 'Alert acknowledged' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
