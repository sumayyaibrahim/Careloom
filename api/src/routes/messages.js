const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route GET /api/messages/history/:patientId
 * @desc Fetch chat history from clinical_messages
 */
router.get('/history/:patientId', async (req, res) => {
  const { patientId } = req.params;
  const { otherPartyId } = req.query; // optional: to filter by specific thread/doctor

  if (!patientId) {
    return res.status(400).json({ error: 'Missing patientId' });
  }

  try {
    let query = supabase
      .from('clinical_messages')
      .select('*')
      .or(`sender_id.eq.${patientId},receiver_id.eq.${patientId}`)
      .order('created_at', { ascending: true });

    if (otherPartyId) {
      query = query.or(`sender_id.eq.${otherPartyId},receiver_id.eq.${otherPartyId}`);
    }

    const { data, error } = await query;

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    console.error('Chat history error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
