const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route GET /api/dashboard/:patientId
 * @desc Get aggregated health trends and adherence scores
 */
router.get('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    // 1. Get recent vitals logs from 'vitals_readings'
    const { data: vitals, error: vitalsError } = await supabase
      .from('vitals_readings')
      .select('*')
      .eq('patient_id', patientId)
      .order('recorded_at', { ascending: false })
      .limit(10);

    // 2. Get medication adherence summary
    const { data: meds, error: medsError } = await supabase
      .from('medication_logs')
      .select('status')
      .eq('patient_id', patientId)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    if (vitalsError || medsError) throw vitalsError || medsError;

    const totalDoses = meds.length;
    const takenDoses = meds.filter(m => m.status === 'taken').length;
    const adherenceScore = totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 100;

    res.status(200).json({
      vitalTrends: vitals,
      adherence7Day: {
        score: adherenceScore,
        total: totalDoses,
        taken: takenDoses
      }
    });

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
