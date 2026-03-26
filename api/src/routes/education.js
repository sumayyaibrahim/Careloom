const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route GET /api/education
 * @desc List education articles/videos
 */
router.get('/', async (req, res) => {
  const { category } = req.query;
  try {
    let query = supabase
      .from('education_content')
      .select('*')
      .eq('is_published', true);

    if (category) query = query.eq('category', category);

    const { data, error } = await query;

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @route GET /api/education/:id
 * @desc Get specific education content details
 */
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { data, error } = await supabase
      .from('education_content')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    res.status(404).json({ error: 'Content not found' });
  }
});

module.exports = router;
