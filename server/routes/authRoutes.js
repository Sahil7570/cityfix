const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, getWorkers } = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.get('/workers', protect, authorizeRoles('committee'), getWorkers);

module.exports = router;
