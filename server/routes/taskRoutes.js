const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();

// Protect EVERY route in this router with JWT authentication
router.use(protect);

// /api/tasks
router.route('/').get(getTasks).post(createTask);

// /api/tasks/:id
router.route('/:id').get(getTaskById).put(updateTask).delete(deleteTask);

module.exports = router;
