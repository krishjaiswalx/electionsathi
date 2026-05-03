const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

router.get('/search', async (req, res) => {
  const { state, district, pincode } = req.query;
  
  try {
    let query = admin.firestore().collection('locations');
    
    if (pincode) {
      query = query.where('pincode', '==', pincode);
    } else if (state && district) {
      query = query.where('state', '==', state).where('district', '==', district);
    } else if (state) {
      query = query.where('state', '==', state);
    }

    const snapshot = await query.limit(20).get();
    const locations = [];
    snapshot.forEach(doc => {
      locations.push({ id: doc.id, ...doc.data() });
    });
    
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
