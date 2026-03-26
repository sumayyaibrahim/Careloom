const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route GET /api/onboarding/profile/:patientId
 * @desc Get patient profile
 */
router.get('/profile/:patientId', async (req, res) => {
  const { patientId } = req.params;
  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(404).json({ error: 'Profile not found' });
  }
});

/**
 * @route POST /api/onboarding/history
 * @desc Complete medical history & profile
 */
router.post('/history', async (req, res) => {
  const { patientId, gender, dateOfBirth, phone, height, weight, bloodGroup } = req.body;

  if (!patientId) {
    return res.status(400).json({ error: 'Missing patientId' });
  }

  try {
    const { data, error } = await supabase
      .from('patients')
      .update({ 
        gender, 
        date_of_birth: dateOfBirth, 
        phone, 
        height, 
        weight, 
        blood_group: bloodGroup,
        status: 'onboarded'
      })
      .eq('id', patientId);

    if (error) throw error;
    res.status(200).json({ message: 'History updated successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/onboarding/devices
 * @desc Register paired devices (wearables/monitors)
 */
router.post('/devices', async (req, res) => {
  const { patientId, deviceType, deviceId, provider } = req.body;

  if (!patientId || !deviceType || !deviceId) {
    return res.status(400).json({ error: 'Missing required device information' });
  }

  try {
    const { data, error } = await supabase
      .from('devices')
      .insert([
        { 
          patient_id: patientId, 
          type: deviceType, 
          status: 'active',
          assigned_at: new Date().toISOString(),
          tenant_id: '8382b986-49fe-4762-b7f9-22d7ae3b447a' // Default tenant
        }
      ]);

    if (error) throw error;
    res.status(201).json({ message: 'Device registered successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
