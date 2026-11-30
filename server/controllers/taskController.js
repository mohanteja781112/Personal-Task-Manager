const mongoose = require('mongoose');
const Task = require('../models/Task');

// @desc    Get all tasks belonging to the logged-in user (supports ?status=&priority=)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  const { status, priority } = req.query;

  // Always scope to the logged-in user so they only see their own tasks
  const filter = { user: req.user._id };

  if (status && ['pending', 'completed'].includes(status)) {
    filter.status = status;
  }

  if (priority && ['low', 'medium', 'high'].includes(priority)) {
    filter.priority = priority;
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });

  return res.status(200).json({
    count: tasks.length,
    tasks,
  });
};

// @desc    Get a single task owned by the logged-in user
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid task ID format' });
  }

  const task = await Task.findOne({ _id: id, user: req.user._id });
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  return res.status(200).json({ task });
};

// @desc    Create a new task for the logged-in user
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body || {};

  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'Please provide a task title' });
  }

  // Never trust a user ID from req.body — always take it from the verified JWT (req.user)
  const task = await Task.create({
    user: req.user._id,
    title: title.trim(),
    description: description ? description.trim() : '',
    status: status || 'pending',
    priority: priority || 'medium',
    dueDate: dueDate || null,
  });

  return res.status(201).json({
    message: 'Task created successfully',
    task,
  });
};

// @desc    Update a task owned by the logged-in user
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid task ID format' });
  }

  // Whitelist allowed editable fields (prevents anyone from changing task.user)
  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body && req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No valid fields provided to update' });
  }

  const task = await Task.findOneAndUpdate(
    { _id: id, user: req.user._id }, // Ownership check
    updates,
    { new: true, runValidators: true } // Return updated doc & enforce schema rules
  );

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  return res.status(200).json({
    message: 'Task updated successfully',
    task,
  });
};

// @desc    Delete a task owned by the logged-in user
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid task ID format' });
  }

  const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  return res.status(200).json({
    message: 'Task deleted successfully',
    id: task._id,
  });
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
