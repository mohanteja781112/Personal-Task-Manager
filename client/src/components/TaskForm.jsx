import { useEffect, useState } from 'react';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: '',
};

/**
 * Reusable form for both Creating a new task and Editing an existing task.
 */
export default function TaskForm({
  onSubmit,
  editingTask,
  onCancelEdit,
  submitting,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [localError, setLocalError] = useState('');

  // Whenever editingTask changes, pre-fill or reset the form
  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || '',
        description: editingTask.description || '',
        priority: editingTask.priority || 'medium',
        dueDate: editingTask.dueDate
          ? new Date(editingTask.dueDate).toISOString().split('T')[0]
          : '',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setLocalError('');
  }, [editingTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!formData.title.trim()) {
      setLocalError('Please enter a task title.');
      return;
    }

    const success = await onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      dueDate: formData.dueDate || null,
    });

    // Reset form only after a successful create
    if (success && !editingTask) {
      setFormData(INITIAL_FORM);
    }
  };

  return (
    <div className="card task-form-card">
      <h2>{editingTask ? 'Edit Task' : 'Add New Task'}</h2>

      {localError && (
        <div className="alert alert-error" role="alert">
          {localError}
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            name="title"
            type="text"
            placeholder="e.g., Review Express middleware notes"
            value={formData.title}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-description">Description (optional)</label>
          <textarea
            id="task-description"
            name="description"
            rows="3"
            placeholder="Add extra details or steps..."
            value={formData.description}
            onChange={handleChange}
            maxLength={1000}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="task-dueDate">Due Date (optional)</label>
            <input
              id="task-dueDate"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? editingTask
                ? 'Saving...'
                : 'Adding...'
              : editingTask
                ? 'Save Changes'
                : 'Add Task'}
          </button>

          {editingTask && (
            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
