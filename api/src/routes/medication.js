const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route POST /api/medication/schedule
 * @desc Set up a medication schedule
 */
router.post('/schedule', async (req, res) => {
  const { patientId, medicationName, dosage, frequency, times, startDate, endDate } = req.body;

  if (!patientId || !medicationName || !dosage || !frequency) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('medication_schedules')
      .insert([
        { 
          patient_id: patientId, 
          medication_name: medicationName, 
          dosage, 
          frequency, 
          scheduled_times: times, // Array of times (e.g. ['08:00', '20:00'])
          start_date: startDate || new Date().toISOString(),
          end_date: endDate,
          is_active: true
        }
      ]);

    if (error) throw error;
    res.status(201).json({ message: 'Medication schedule created' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/medication/schedule/:patientId
 * @desc Get all active medication schedules for a patient
 */
router.get('/schedule/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    const { data, error } = await supabase
      .from('medication_schedules')
      .select('*')
      .eq('patient_id', patientId)
      .eq('is_active', true);

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/medication/dose
 * @desc Record dose confirmation (Taken / Missed / Snoozed)
 */
router.post('/dose', async (req, res) => {
  const { scheduleId, patientId, status, takenAt, scheduledTime } = req.body;

  if (!scheduleId || !patientId || !status) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('medication_logs')
      .insert([
        { 
          schedule_id: scheduleId, 
          patient_id: patientId, 
          status, // 'taken', 'missed', 'snoozed'
          taken_at: takenAt || (status === 'taken' ? new Date().toISOString() : null),
          scheduled_time: scheduledTime
        }
      ]);

    if (error) throw error;
    res.status(201).json({ message: `Dose recorded as ${status}` });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/medication/adherence/:patientId
 * @desc Get medication adherence score
 */
router.get('/adherence/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    // Basic logic: count taken vs total scheduled for last 30 days
    const { data, error } = await supabase
      .from('medication_logs')
      .select('status')
      .eq('patient_id', patientId)
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    if (error) throw error;

    const total = data.length;
    const taken = data.filter(d => d.status === 'taken').length;
    const score = total > 0 ? (taken / total) * 100 : 100;

    res.status(200).json({ adherenceScore: Math.round(score), totalDoses: total, takenDoses: taken });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
