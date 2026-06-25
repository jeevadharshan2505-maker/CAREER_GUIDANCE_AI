import { Notification } from '../config/db.js';
import { Assessment, User } from '../config/db.js';

const resolveSortedArray = async (result) => {
  if (Array.isArray(result)) return result;
  if (result && typeof result.sort === 'function') {
    const sorted = result.sort({ createdAt: -1 });
    return Array.isArray(sorted) ? sorted : await sorted;
  }
  return [];
};

// GET /api/notifications
export const getNotifications = async (req, res) => {
  try {
    const { category, isRead, page = 1, limit = 20 } = req.query;
    let query = { userId: req.user._id };
    if (category && category !== 'All') query.category = category;
    if (isRead !== undefined) query.isRead = isRead === 'true';

    let notifications = await resolveSortedArray(Notification.find(query));

    // Pagination
    const total = notifications.length;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    notifications = notifications.slice(offset, offset + parseInt(limit));

    res.json({ notifications, total, unreadCount: (await resolveSortedArray(Notification.find({ userId: req.user._id, isRead: false }))).length });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error fetching notifications' });
  }
};

// GET /api/notifications/unread-count
export const getUnreadCount = async (req, res) => {
  try {
    const notifications = await resolveSortedArray(Notification.find({ userId: req.user._id, isRead: false }));
    res.json({ count: notifications.length });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/notifications/:id/read
export const markAsRead = async (req, res) => {
  try {
    const n = await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    if (!n) return res.status(404).json({ message: 'Notification not found' });
    res.json(n);
  } catch (error) {
    console.error('Error marking as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/notifications/read-all
export const markAllAsRead = async (req, res) => {
  try {
    const { category } = req.body;
    let query = { userId: req.user._id, isRead: false };
    if (category && category !== 'All') query.category = category;
    await Notification.updateMany(query, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/notifications (internal / admin use)
export const createNotification = async (req, res) => {
  try {
    const { userId, title, message, category, link, icon, metadata } = req.body;
    const notif = await Notification.create({ userId, title, message, category: category || 'System', link, icon, metadata });
    res.status(201).json(notif);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
