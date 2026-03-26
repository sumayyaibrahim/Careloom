const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route POST /api/auth/signup
 * @desc Register a new patient
 */
router.post('/signup', async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // 1. Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    // 2. Create patient profile in 'patients' table
    const { data: profileData, error: profileError } = await supabase
      .from('patients')
      .insert([
        {
          id: authData.user.id,
          first_name: firstName,
          last_name: lastName,
          email: email,
          status: 'active',
          tenant_id: '8382b986-49fe-4762-b7f9-22d7ae3b447a' // Default tenant for this project
        }
      ]);

    if (profileError) throw profileError;

    res.status(201).json({
      message: 'User created successfully',
      user: authData.user
    });
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and return session
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    res.status(200).json({
      message: 'Login successful',
      session: data.session
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(401).json({ error: error.message });
  }
});

/**
 * @route POST /api/auth/consent
 * @desc Record regulatory consent
 */
router.post('/consent', async (req, res) => {
  const { patientId, consentType, version } = req.body;

  if (!patientId || !consentType) {
    return res.status(400).json({ error: 'Missing patientId or consentType' });
  }

  try {
    const { data, error } = await supabase
      .from('consent_logs')
      .insert([
        {
          patient_id: patientId,
          consent_type: consentType,
          version: version || '1.0',
          given_at: new Date().toISOString()
        }
      ]);

    if (error) throw error;

    res.status(200).json({ message: 'Consent recorded successfully' });
  } catch (error) {
    console.error('Consent error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route POST /api/auth/reset-password
 * @desc Create a password reset request
 */
router.post('/reset-password', async (req, res) => {
  const { email, patientId } = req.body;

  if (!email || !patientId) {
    return res.status(400).json({ error: 'Missing email or patientId' });
  }

  try {
    const { data, error } = await supabase
      .from('password_resets')
      .insert([
        {
          patient_id: patientId,
          email: email,
          token: Math.random().toString(36).substring(2, 15), // Mock token for now
          expires_at: new Date(Date.now() + 3600000).toISOString(), // 1 hour expiry
          created_at: new Date().toISOString()
        }
      ]);

    if (error) throw error;

    res.status(200).json({ message: 'Password reset request created' });
  } catch (error) {
    console.error('Reset password error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
