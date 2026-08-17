const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const { protect, attachUser, authorizeRoles } = require('../middleware/authMiddleware');
const {
  analyzePhoto,
  checkDuplicate,
  createComplaint,
  supportComplaint,
  getComplaints,
  getComplaintById,
  assignWorker,
  updateWorkerProgress,
  closeComplaint,
  updateComplaint
} = require('../controllers/complaintController');

router.get('/', attachUser, getComplaints);
router.get('/:id', getComplaintById);
router.post('/analyze-photo', protect, upload.single('image'), analyzePhoto);
router.post('/check-duplicate', protect, checkDuplicate);
router.post('/', protect, upload.single('image'), createComplaint);
router.put('/:id/support', protect, supportComplaint);
router.put('/:id/edit', protect, upload.single('image'), updateComplaint);

// Committee routes
router.put('/:id/assign', protect, authorizeRoles('committee'), assignWorker);
router.put('/:id/close', protect, authorizeRoles('committee'), closeComplaint);

// Worker routes
router.put('/:id/progress', protect, authorizeRoles('worker'), upload.single('completionImage'), updateWorkerProgress);

module.exports = router;
