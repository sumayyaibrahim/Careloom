const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route GET /api/careplan/:patientId
 * @desc Get the daily care plan (tasks, meds, etc.) for a patient
 */
router.get('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    // Note: patient_program_id might be different from patientId, 
    // but we'll try to match it for now or use a join if needed.
    const { data, error } = await supabase
      .from('patient_program_tasks')
      .select('*')
      .eq('patient_program_id', patientId) // Adjusted based on user schema
      .eq('status', 'pending')
      .order('scheduled_time', { ascending: true });

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/careplan/task/complete
 * @desc Mark a care plan task as completed
 */
router.post('/task/complete', async (req, res) => {
  const { taskId, patientId } = req.body;

  if (!taskId || !patientId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('patient_program_tasks')
      .update({ 
        status: 'completed', 
        completed_at: new Date().toISOString() 
      })
      .eq('id', taskId)
      .eq('patient_program_id', patientId);

    if (error) throw error;
    res.status(200).json({ message: 'Task marked as completed' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/careplan/checkin
 * @desc Submit a daily health check-in questionnaire
 */
router.post('/checkin', async (req, res) => {
  const { patientId, answers, mood, appetite } = req.body;

  if (!patientId || !answers) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('daily_checkins')
      .insert([
        { 
          patient_id: patientId, 
          answers, // JSON record of questionnaire
          mood,
          appetite,
          submitted_at: new Date().toISOString()
        }
      ]);

    if (error) throw error;
    res.status(201).json({ message: 'Check-in submitted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
