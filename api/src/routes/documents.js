const express = require('express');
const { supabase } = require('../config');
const router = express.Router();

/**
 * @route POST /api/documents/upload
 * @desc Upload patient prescription metadata to documents table
 */
router.post('/upload', async (req, res) => {
  const { patientId, fileName, fileUrl, fileType, category } = req.body;

  if (!patientId || !fileName || !fileUrl) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('documents')
      .insert([
        {
          patient_id: patientId,
          name: fileName,
          url: fileUrl,
          type: fileType || 'application/pdf',
          category: category || 'prescription',
          created_at: new Date().toISOString()
        }
      ]);

    if (error) throw error;

    res.status(201).json({ message: 'Document record created successfully' });
  } catch (error) {
    console.error('Document upload error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
