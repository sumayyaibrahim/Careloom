const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route POST /api/vitals/log
 * @desc Log patient vitals (BP, Glucose, HR, etc.)
 */
router.post('/log', async (req, res) => {
  const { patientId, vitalType, value, unit, measuredAt, source } = req.body;
  const numericValue = parseFloat(value);

  if (!patientId || !vitalType || isNaN(numericValue)) {
    return res.status(400).json({ error: 'Missing required fields or invalid value' });
  }

  try {
    // 1. Log the vital record in 'vitals_readings'
    const { data, error } = await supabase
      .from('vitals_readings')
      .insert([
        { 
          patient_id: patientId, 
          metric: vitalType, 
          value: numericValue, 
          unit, 
          recorded_at: measuredAt || new Date().toISOString(),
          source: source || 'manual'
        }
      ]);

    if (error) throw error;

    // 2. Check for critical thresholds and auto-generate alerts in 'vitals_alerts'
    let alertMessage = null;
    const type = vitalType.toLowerCase();

    if (type.includes('blood pressure')) {
      if (numericValue > 140) alertMessage = `High Blood Pressure: ${numericValue} ${unit || 'mmHg'}`;
      else if (numericValue < 90) alertMessage = `Low Blood Pressure: ${numericValue} ${unit || 'mmHg'}`;
    } else if (type.includes('glucose')) {
      if (numericValue > 180) alertMessage = `High Glucose: ${numericValue} ${unit || 'mg/dL'}`;
      else if (numericValue < 70) alertMessage = `Low Glucose: ${numericValue} ${unit || 'mg/dL'}`;
    } else if (type.includes('heart rate')) {
      if (numericValue > 100) alertMessage = `High Heart Rate: ${numericValue} ${unit || 'bpm'}`;
      else if (numericValue < 60) alertMessage = `Low Heart Rate: ${numericValue} ${unit || 'bpm'}`;
    } else if (type.includes('oxygen') || type.includes('spo2')) {
      if (numericValue < 92) alertMessage = `Low Oxygen Saturation: ${numericValue}${unit || '%'}`;
    }

    if (alertMessage) {
      await supabase.from('vitals_alerts').insert([{
        patient_id: patientId,
        metric: vitalType,
        value: numericValue.toString(),
        severity: 'critical',
        alert_message: alertMessage,
        status: 'pending'
      }]);
    }

    res.status(201).json({ 
      message: `${vitalType} logged successfully`,
      hasAlert: !!alertMessage
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/vitals/history/:patientId
 * @desc Get vitals history for a patient
 */
router.get('/history/:patientId', async (req, res) => {
  const { patientId } = req.params;
  const { type, limit } = req.query;

  try {
    let query = supabase
      .from('vitals_readings')
      .select('*')
      .eq('patient_id', patientId)
      .order('recorded_at', { ascending: false });

    if (type) query = query.eq('metric', type);
    if (limit) query = query.limit(parseInt(limit));

    const { data, error } = await query;

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/vitals/stats/:patientId
 * @desc Get weekly vital statistics (trends for graphs)
 */
router.get('/stats/:patientId', async (req, res) => {
  const { patientId } = req.params;
  const { metric } = req.query;

  try {
    // Fetch last 7 days of readings
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    
    let query = supabase
      .from('vitals_readings')
      .select('metric, value, recorded_at')
      .eq('patient_id', patientId)
      .gte('recorded_at', sevenDaysAgo);

    if (metric) query = query.eq('metric', metric);

    const { data, error } = await query;
    if (error) throw error;

    // Simulate SQL GROUP BY / AVG in JS for mobile-friendly response
    const stats = data.reduce((acc, curr) => {
      const date = curr.recorded_at.split('T')[0];
      const key = `${date}_${curr.metric}`;
      if (!acc[key]) acc[key] = { date, metric: curr.metric, sum: 0, count: 0 };
      acc[key].sum += curr.value;
      acc[key].count += 1;
      return acc;
    }, {});

    const trend = Object.values(stats).map(s => ({
      date: s.date,
      metric: s.metric,
      averageValue: Math.round((s.sum / s.count) * 100) / 100
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.status(200).json(trend);
  } catch (error) {
    console.error('Stats error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
