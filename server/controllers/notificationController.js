const Notification = require('../models/Notification');
const memoryStore = require('../store/memoryStore');

// @desc Get notifications for logged in user
// @route GET /api/notifications
exports.getUserNotifications = async (req, res) => {
  try {
    const isDbConnected = Notification.db && Notification.db.readyState === 1;

    if (isDbConnected) {
      const list = await Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(30);
      return res.json(list);
    } else {
      const list = memoryStore.notifications
        .filter(n => n.userId.toString() === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(list);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
};

// @desc Mark notification as read
// @route PUT /api/notifications/:id/read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const isDbConnected = Notification.db && Notification.db.readyState === 1;

    if (isDbConnected) {
      const notif = await Notification.findById(id);
      if (notif) {
        notif.read = true;
        await notif.save();
      }
      return res.json({ success: true });
    } else {
      const notif = memoryStore.notifications.find(n => n._id.toString() === id.toString());
      if (notif) {
        notif.read = true;
      }
      return res.json({ success: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error marking notification as read' });
  }
};
