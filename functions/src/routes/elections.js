const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

router.get('/', async (req, res) => {
  try {
    const snapshot = await admin.firestore().collection('elections').get();
    const elections = [];
    snapshot.forEach(doc => {
      elections.push({ id: doc.id, ...doc.data() });
    });
    res.json(elections);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
