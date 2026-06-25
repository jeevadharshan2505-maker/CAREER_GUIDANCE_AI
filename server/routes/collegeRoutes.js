import express from 'express';
import { searchColleges, COLLEGES } from '../data/collegeDatabase.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/colleges — search + filter with pagination
router.get('/', protect, (req, res) => {
  try {
    const { state, stream, course, specialization, type, search, page = 1, limit = 12 } = req.query;
    
    console.log('[Backend] /api/colleges received query:', req.query);
    
    const result = searchColleges({
      state: state || '',
      stream: stream || '',
      course: course || '',
      specialization: specialization || '',
      type: type || '',
      search: search || '',
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 12,
    });
    
    console.log(`[Backend] Returned ${result.colleges.length} colleges out of ${result.total} matching filters.`);
    
    res.json(result);
  } catch (err) {
    console.error('College search error:', err);
    res.status(500).json({ message: 'Error searching college database', error: err.message });
  }
});

// GET /api/colleges/meta — dropdown metadata (states, streams, etc.)
router.get('/meta', protect, (req, res) => {
  try {
    const allStates = [...new Set(COLLEGES.map(c => c.state))].sort();
    const allStreams = [...new Set(COLLEGES.flatMap(c => c.streams))].sort();
    const allTypes = [...new Set(COLLEGES.map(c => c.type))].sort();
    const allSpecs = [...new Set(COLLEGES.flatMap(c => c.specializations))].sort();
    res.json({
      totalColleges: COLLEGES.length,
      states: allStates,
      streams: allStreams,
      types: allTypes,
      specializations: allSpecs,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching college metadata' });
  }
});

export default router;
